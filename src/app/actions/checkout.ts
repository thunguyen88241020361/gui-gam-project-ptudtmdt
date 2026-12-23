"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomerOrNull } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { VOUCHER_COOKIE, getCart } from "@/lib/cart";
import { checkSlot } from "@/lib/availability";
import { isAddressServed } from "@/lib/address";
import { computeCommission, splitDiscount } from "@/lib/pricing";
import { pickCommissionRule } from "@/lib/commission";
import { newOrderCode } from "@/lib/codes";
import { buildPaymentUrl, newTxnRef, vnpayConfigured } from "@/lib/vnpay";
import { confirmPayment } from "@/lib/payment";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { formatDateTime } from "@/lib/format";

export type CheckoutState = { error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> } | null;

const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s.]/g, ""))
  .refine((s) => /^0\d{9}$/.test(s), "Số điện thoại cần đủ 10 chữ số, bắt đầu bằng 0");

const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2, "Bạn vui lòng nhập họ tên người được chăm sóc").max(120),
  recipientBirthYear: z
    .string()
    .optional()
    .transform((s) => (s ? Number(s) : null))
    .refine((n) => n === null || (Number.isInteger(n) && n >= 1900 && n <= new Date().getFullYear()), "Năm sinh chưa hợp lệ"),
  recipientGender: z.enum(["MALE", "FEMALE", "OTHER"]).optional().or(z.literal("").transform(() => undefined)),
  recipientMobilityLevel: z.enum(["INDEPENDENT", "ASSISTED", "BEDRIDDEN"]).optional().or(z.literal("").transform(() => undefined)),
  recipientMedicalNotes: z.string().trim().max(1000).optional(),
  addrProvince: z.string().min(1, "Bạn vui lòng chọn tỉnh/thành phố"),
  addrWard: z.string().min(1, "Bạn vui lòng chọn phường/xã"),
  streetAddress: z.string().trim().min(3, "Bạn vui lòng nhập số nhà, tên đường").max(255),
  contactName: z.string().trim().min(2, "Bạn vui lòng nhập tên người liên hệ").max(120),
  contactPhone: phone,
  customerNote: z.string().trim().max(1000).optional(),
  agree: z.literal("on", { message: "Bạn cần đồng ý với chính sách hủy lịch" }),
});

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim() || "127.0.0.1";
}

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

/** Trang 17 → tạo đơn (PROJECT_SPEC 7.3–7.7) → chuyển sang VNPay */
export async function checkoutAction(_: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await getCustomerOrNull();
  if (!user) redirect("/dang-nhap?callbackUrl=/dat-lich/thanh-toan");
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { ...raw };
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { fieldErrors: fe, values };
  }
  const d = parsed.data;

  await runLazyJobs();
  const settings = await getSettings();
  const cart = await getCart(user.id);
  if (cart.lines.length === 0) redirect("/gio-hang");
  if (cart.lines.some((l) => l.problem)) return { error: "Giỏ hàng có gói không còn cung cấp. Bạn quay lại giỏ hàng để xóa nhé.", values };
  const provider = cart.provider!;

  // Địa chỉ: phường thuộc tỉnh đã chọn và nằm trong khu vực phục vụ của đơn vị
  const ward = await prisma.administrativeUnit.findUnique({ where: { code: d.addrWard }, include: { parent: true } });
  const province = await prisma.administrativeUnit.findUnique({ where: { code: d.addrProvince } });
  if (!ward || !province || (ward.parentCode !== province.code && ward.parent?.parentCode !== province.code)) {
    return { fieldErrors: { addrWard: "Phường/xã không thuộc tỉnh/thành phố đã chọn" }, values };
  }
  if (!(await isAddressServed(provider.id, ward.code))) {
    return { fieldErrors: { addrWard: `${provider.name} chưa phục vụ ${ward.name}. Bạn chọn địa chỉ khác hoặc đơn vị khác nhé.` }, values };
  }
  if (cart.voucherCode && !cart.voucher) {
    return { error: `Mã giảm giá ${cart.voucherCode} không còn dùng được: ${cart.voucherError}. Bạn quay lại giỏ hàng để bỏ mã.`, values };
  }

  // Kiểm tra lại từng lịch (thời gian, nhân viên, trùng lịch)
  const checks: { endAt: Date; blockedUntil: Date }[] = [];
  for (const l of cart.lines) {
    const c = await checkSlot({ service: l.service, caregiverId: l.caregiverId, startAt: l.startAt, quantity: l.quantity, customerId: user.id, excludeCartItemId: l.id });
    if (!c.ok) return { error: `Lịch "${l.service.name}" lúc ${formatDateTime(l.startAt)}: ${c.error} Bạn quay lại giỏ hàng để đổi giờ nhé.`, values };
    checks.push(c);
  }

  const now = new Date();
  const voucherSplit = splitDiscount(cart.lines.map((l) => l.amounts.subtotalAmount), cart.summary.voucherDiscount);
  const expiresAt = new Date(now.getTime() + settings["booking.payment_expire_minutes"] * 60_000);
  const fullAddress = `${d.streetAddress}, ${ward.name}, ${province.name}`;

  let orderCode = "";
  let paymentRef = "";
  try {
    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < 5; i++) {
        orderCode = newOrderCode(settings["order.code_prefix"], now);
        if (!(await tx.order.findUnique({ where: { orderCode } }))) break;
      }
      const order = await tx.order.create({
        data: {
          orderCode,
          customerId: user.id,
          providerId: provider.id,
          recipientName: d.recipientName,
          recipientBirthYear: d.recipientBirthYear,
          recipientGender: d.recipientGender ?? null,
          recipientMobilityLevel: d.recipientMobilityLevel ?? null,
          recipientMedicalNotes: d.recipientMedicalNotes || null,
          provinceCode: province.code,
          wardCode: ward.code,
          districtCode: ward.parent?.level === "DISTRICT" ? ward.parent.code : null,
          streetAddress: d.streetAddress,
          fullAddress,
          contactName: d.contactName,
          contactPhone: d.contactPhone,
          customerNote: d.customerNote || null,
          listAmount: cart.summary.listAmount,
          saleDiscountAmount: cart.summary.saleDiscount,
          voucherId: cart.voucher ? (await tx.voucher.findUnique({ where: { code: cart.voucher.code } }))?.id : null,
          voucherCode: cart.voucher?.code ?? null,
          voucherDiscountAmount: cart.summary.voucherDiscount,
          totalAmount: cart.summary.total,
          freeCancelHours: settings["cancel.free_cancel_hours"],
          lateCancelRefundPercent: settings["cancel.late_refund_percent"],
          paymentExpiresAt: expiresAt,
        },
      });
      for (const [i, l] of cart.lines.entries()) {
        const rule = await pickCommissionRule(tx, provider.id, l.service.categoryId, now);
        const calcType = rule?.calcType ?? "PERCENT";
        const rate = rule ? Number(rule.rateValue) : 10;
        const commissionAmount = computeCommission(calcType, rate, l.amounts.subtotalAmount);
        const booking = await tx.booking.create({
          data: {
            bookingCode: `${orderCode}-${i + 1}`,
            orderId: order.id,
            customerId: user.id,
            providerId: provider.id,
            serviceId: l.serviceId,
            caregiverId: l.caregiverId,
            serviceName: l.service.name,
            pricingUnit: l.service.pricingUnit,
            listUnitPrice: l.amounts.listUnitPrice,
            unitPrice: l.amounts.unitPrice,
            quantity: l.quantity,
            subtotalAmount: l.amounts.subtotalAmount,
            saleDiscountAmount: l.amounts.saleDiscountAmount,
            voucherDiscountAmount: voucherSplit[i],
            totalAmount: l.amounts.subtotalAmount - voucherSplit[i],
            startAt: l.startAt,
            endAt: checks[i].endAt,
            blockedUntil: checks[i].blockedUntil,
            status: "PENDING_PAYMENT",
            commissionRuleId: rule?.id ?? null,
            commissionType: calcType,
            commissionValue: rate,
            commissionAmount,
            providerPayoutAmount: l.amounts.subtotalAmount - commissionAmount,
          },
        });
        await tx.bookingStatusHistory.create({
          data: { bookingId: booking.id, fromStatus: null, toStatus: "PENDING_PAYMENT", changedBy: user.id, note: "Tạo đơn" },
        });
      }
      paymentRef = newTxnRef(orderCode);
      await tx.payment.create({
        data: { orderId: order.id, gateway: "VNPAY", type: "PAYMENT", amount: cart.summary.total, status: "PENDING", txnRef: paymentRef },
      });
      await tx.cartItem.deleteMany({ where: { customerId: user.id } });
    });
  } catch (e) {
    // Lớp bảo vệ cuối: exclusion constraint chống trùng lịch khi có yêu cầu đồng thời
    if (String(e).includes("no_caregiver_overlap")) {
      return { error: "Một nhân viên vừa được người khác đặt trùng khung giờ. Bạn quay lại giỏ hàng để chọn giờ khác nhé.", values };
    }
    throw e;
  }

  (await cookies()).delete(VOUCHER_COOKIE);
  revalidatePath("/", "layout");

  if (!vnpayConfigured()) redirect(`/dat-lich/thanh-cong?don=${orderCode}`);
  redirect(
    buildPaymentUrl({
      txnRef: paymentRef,
      amount: cart.summary.total,
      orderInfo: `Thanh toan don ${orderCode}`,
      ipAddr: await clientIp(),
      returnUrl: `${await siteUrl()}/dat-lich/thanh-cong`,
      expiresAt,
    }),
  );
}

/** Trang 12 (thất bại): thanh toán lại nếu đơn còn hạn */
export async function retryPaymentAction(formData: FormData) {
  const user = await getCustomerOrNull();
  if (!user) redirect("/dang-nhap");
  await runLazyJobs();
  const order = await prisma.order.findFirst({ where: { orderCode: String(formData.get("orderCode")), customerId: user.id } });
  if (!order || order.paymentStatus !== "UNPAID" || order.paymentExpiresAt <= new Date()) {
    redirect(`/dat-lich/thanh-cong?don=${order?.orderCode ?? ""}`);
  }
  if (!vnpayConfigured()) redirect(`/dat-lich/thanh-cong?don=${order.orderCode}`);
  const txnRef = newTxnRef(order.orderCode);
  await prisma.payment.create({
    data: { orderId: order.id, gateway: "VNPAY", type: "PAYMENT", amount: order.totalAmount, status: "PENDING", txnRef },
  });
  redirect(
    buildPaymentUrl({
      txnRef,
      amount: order.totalAmount,
      orderInfo: `Thanh toan don ${order.orderCode}`,
      ipAddr: await clientIp(),
      returnUrl: `${await siteUrl()}/dat-lich/thanh-cong`,
      expiresAt: order.paymentExpiresAt,
    }),
  );
}

/**
 * CHỈ DÙNG KHI CHẠY LOCAL (NODE_ENV khác production): giả lập VNPay gọi IPN thành công,
 * vì máy chủ VNPay không gọi được về localhost. Đi qua đúng hàm confirmPayment() của IPN.
 */
export async function simulatePaymentAction(formData: FormData) {
  if (process.env.NODE_ENV === "production") throw new Error("Không dùng được trên môi trường production");
  const user = await getCustomerOrNull();
  if (!user) redirect("/dang-nhap");
  const order = await prisma.order.findFirst({
    where: { orderCode: String(formData.get("orderCode")), customerId: user.id, paymentStatus: "UNPAID" },
    include: { payments: { where: { status: "PENDING", type: "PAYMENT" }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order) redirect("/tai-khoan/lich-hen");
  let payment = order.payments[0];
  if (!payment) {
    payment = await prisma.payment.create({
      data: { orderId: order.id, gateway: "VNPAY", type: "PAYMENT", amount: order.totalAmount, status: "PENDING", txnRef: newTxnRef(order.orderCode) },
    });
  }
  await confirmPayment({
    txnRef: payment.txnRef,
    amount: payment.amount,
    success: formData.get("result") !== "fail",
    responseCode: formData.get("result") === "fail" ? "24" : "00",
    gatewayTxnNo: "DEV-SIMULATED",
    bankCode: "DEV",
    raw: { simulated: "true" },
  });
  redirect(`/dat-lich/thanh-cong?don=${order.orderCode}`);
}
