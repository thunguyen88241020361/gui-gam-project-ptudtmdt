"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminOrNull } from "@/lib/session";
import { changeBookingStatus } from "@/lib/bookings";
import { canTransition } from "@/lib/booking-status";
import { recordRefund } from "@/lib/refund";
import { slugify } from "@/lib/codes";
import { fromVnLocal, formatVND } from "@/lib/format";
import { type ActionResult, optionalUrlSchema, parseMoney, zodFieldErrors } from "@/lib/form";

// Server action của admin (07.x). Mọi action kiểm tra lại vai trò ADMIN ở server.

const NOT_ADMIN: ActionResult = { error: "Phiên đăng nhập đã hết. Bạn đăng nhập lại bằng tài khoản quản trị nhé." };

// ===================== 07.2 Duyệt đối tác =====================

export async function approveProviderAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const res = await prisma.provider.updateMany({
    where: { id: String(formData.get("id")), status: "PENDING" },
    data: { status: "APPROVED", approvedAt: new Date(), approvedBy: admin.id, rejectionReason: null },
  });
  if (res.count !== 1) return { error: "Hồ sơ không còn ở trạng thái chờ duyệt." };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã duyệt đối tác." };
}

export async function rejectProviderAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 10) return { fieldErrors: { reason: "Bạn ghi rõ lý do (ít nhất 10 ký tự) để đơn vị biết cần bổ sung gì" } };
  const res = await prisma.provider.updateMany({
    where: { id: String(formData.get("id")), status: "PENDING" },
    data: { status: "REJECTED", rejectionReason: reason.slice(0, 1000), approvedAt: null, approvedBy: null },
  });
  if (res.count !== 1) return { error: "Hồ sơ không còn ở trạng thái chờ duyệt." };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã từ chối hồ sơ." };
}

// ===================== 07.3 / 07.4 Khóa, mở khóa tài khoản =====================

/** Khóa/mở khóa tài khoản khách hàng hoặc chủ đơn vị (khóa đơn vị = khóa users.status của chủ) */
export async function setUserLockAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const lock = formData.get("lock") === "1";
  const reason = String(formData.get("reason") ?? "").trim();
  if (lock && reason.length < 5) return { fieldErrors: { reason: "Bạn ghi lý do khóa (ít nhất 5 ký tự)" } };
  const user = await prisma.user.findUnique({ where: { id: String(formData.get("userId")) } });
  if (!user || user.role === "ADMIN") return { error: "Không tìm thấy tài khoản." };
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: lock ? { status: "LOCKED", lockedReason: reason.slice(0, 500) } : { status: "ACTIVE", lockedReason: null },
    }),
    // Đơn vị bị khóa không hiện trên sàn: bỏ gói của đơn vị khỏi giỏ hàng của khách
    ...(lock && user.role === "PROVIDER"
      ? [prisma.cartItem.deleteMany({ where: { provider: { ownerUserId: user.id } } })]
      : []),
  ]);
  revalidatePath("/admin", "layout");
  return { ok: true, message: lock ? "Đã khóa tài khoản." : "Đã mở khóa tài khoản." };
}

// ===================== 07.5 Loại dịch vụ =====================

const categorySchema = z.object({
  name: z.string().trim().min(2, "Bạn nhập tên loại dịch vụ").max(100, "Tên tối đa 100 ký tự"),
  slug: z.string().trim().max(120),
  description: z.string().trim().max(1000, "Mô tả tối đa 1000 ký tự"),
  iconUrl: optionalUrlSchema,
  sortOrder: z.number({ message: "Thứ tự là số nguyên" }).int("Thứ tự là số nguyên").min(0, "Thứ tự từ 0").max(999),
});

export async function saveCategoryAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = categorySchema.safeParse({
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    description: raw.description ?? "",
    iconUrl: raw.iconUrl ?? "",
    sortOrder: raw.sortOrder?.trim() ? Number(raw.sortOrder) : 0,
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const slug = slugify(d.slug || d.name);
  if (!slug) return { fieldErrors: { slug: "Đường dẫn chỉ gồm chữ không dấu, số và dấu gạch ngang" } };
  const id = raw.id || null;
  const dup = await prisma.serviceCategory.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) } });
  if (dup) return { fieldErrors: { slug: `Đường dẫn "${slug}" đã được dùng cho loại "${dup.name}"` } };
  const data = { name: d.name, slug, description: d.description || null, iconUrl: d.iconUrl || null, sortOrder: d.sortOrder };
  if (id) await prisma.serviceCategory.update({ where: { id }, data });
  else await prisma.serviceCategory.create({ data });
  revalidatePath("/admin/loai-dich-vu");
  return { ok: true, message: id ? "Đã lưu loại dịch vụ." : "Đã thêm loại dịch vụ." };
}

/** Ẩn/hiện loại dịch vụ (ẩn thay vì xóa khi đã có gói) */
export async function toggleCategoryAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const c = await prisma.serviceCategory.findUnique({ where: { id: String(formData.get("id")) } });
  if (!c) return { error: "Không tìm thấy loại dịch vụ." };
  await prisma.serviceCategory.update({ where: { id: c.id }, data: { isActive: !c.isActive } });
  revalidatePath("/admin/loai-dich-vu");
  return { ok: true };
}

/** Xóa loại dịch vụ chưa có gói nào */
export async function deleteCategoryAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const id = String(formData.get("id"));
  const [services, rules] = await Promise.all([
    prisma.service.count({ where: { categoryId: id } }),
    prisma.commissionRule.count({ where: { categoryId: id } }),
  ]);
  if (services > 0 || rules > 0) return { error: "Loại dịch vụ đã có gói nên không xóa được. Bạn dùng nút Ẩn thay thế." };
  await prisma.serviceCategory.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/loai-dich-vu");
  return { ok: true, message: "Đã xóa loại dịch vụ." };
}

// ===================== 07.6 Mã giảm giá =====================

const voucherSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,50}$/, "Mã gồm 3–50 ký tự: chữ không dấu, số, gạch ngang"),
    name: z.string().trim().min(3, "Bạn nhập tên chương trình").max(150),
    description: z.string().trim().max(1000),
    discountType: z.enum(["PERCENT", "FIXED"], { message: "Bạn chọn kiểu giảm" }),
    discountValue: z.number({ message: "Bạn nhập mức giảm" }).positive("Mức giảm cần lớn hơn 0"),
    maxDiscountAmount: z.number().int().positive("Trần giảm cần lớn hơn 0").nullable(),
    minOrderAmount: z.number().int().min(0),
    providerId: z.string(),
    usageLimitTotal: z.number().int().positive("Tổng lượt cần lớn hơn 0").nullable(),
    usageLimitPerUser: z.number({ message: "Bạn nhập số lượt mỗi khách" }).int().min(1, "Mỗi khách ít nhất 1 lượt").max(100),
    startsAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "Bạn chọn thời gian bắt đầu"),
    endsAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "Bạn chọn thời gian kết thúc"),
  })
  .superRefine((d, ctx) => {
    if (d.discountType === "PERCENT" && d.discountValue > 100) {
      ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Giảm theo % tối đa 100" });
    }
    if (d.discountType === "FIXED" && !Number.isInteger(d.discountValue)) {
      ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Số tiền giảm là số nguyên" });
    }
    if (d.endsAt <= d.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Thời gian kết thúc cần sau thời gian bắt đầu" });
  });

const vnDateTime = (s: string) => fromVnLocal(s.slice(0, 10), s.slice(11, 16));

export async function saveVoucherAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = voucherSchema.safeParse({
    code: raw.code ?? "",
    name: raw.name ?? "",
    description: raw.description ?? "",
    discountType: raw.discountType,
    discountValue: raw.discountType === "FIXED" ? (parseMoney(raw.discountValue) ?? undefined) : raw.discountValue?.trim() ? Number(raw.discountValue.replace(",", ".")) : undefined,
    maxDiscountAmount: raw.discountType === "PERCENT" ? parseMoney(raw.maxDiscountAmount) : null,
    minOrderAmount: parseMoney(raw.minOrderAmount) ?? 0,
    providerId: raw.providerId ?? "",
    usageLimitTotal: raw.usageLimitTotal?.trim() ? Number(raw.usageLimitTotal) : null,
    usageLimitPerUser: raw.usageLimitPerUser?.trim() ? Number(raw.usageLimitPerUser) : undefined,
    startsAt: raw.startsAt ?? "",
    endsAt: raw.endsAt ?? "",
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const id = raw.id || null;
  const dup = await prisma.voucher.findFirst({ where: { code: d.code, ...(id ? { id: { not: id } } : {}) } });
  if (dup) return { fieldErrors: { code: "Mã này đã tồn tại" } };
  if (d.providerId) {
    const p = await prisma.provider.findFirst({ where: { id: d.providerId, status: "APPROVED" } });
    if (!p) return { fieldErrors: { providerId: "Đơn vị không hợp lệ" } };
  }
  if (id) {
    const existing = await prisma.voucher.findUnique({ where: { id }, include: { _count: { select: { orders: true } } } });
    if (!existing) return { error: "Không tìm thấy mã giảm giá." };
    if (existing._count.orders > 0 && existing.code !== d.code) {
      return { fieldErrors: { code: "Mã đã được dùng trong đơn nên không đổi được chữ mã" } };
    }
  }
  const data = {
    code: d.code,
    name: d.name,
    description: d.description || null,
    discountType: d.discountType,
    discountValue: d.discountValue,
    maxDiscountAmount: d.discountType === "PERCENT" ? d.maxDiscountAmount : null,
    minOrderAmount: d.minOrderAmount,
    providerId: d.providerId || null,
    usageLimitTotal: d.usageLimitTotal,
    usageLimitPerUser: d.usageLimitPerUser,
    startsAt: vnDateTime(d.startsAt),
    endsAt: vnDateTime(d.endsAt),
  };
  if (id) await prisma.voucher.update({ where: { id }, data });
  else await prisma.voucher.create({ data: { ...data, createdBy: admin.id } });
  revalidatePath("/admin/ma-giam-gia");
  redirect(`/admin/ma-giam-gia?da-luu=${id ? "sua" : "them"}`);
}

/** Bật/tắt mã */
export async function toggleVoucherAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const v = await prisma.voucher.findUnique({ where: { id: String(formData.get("id")) } });
  if (!v) return { error: "Không tìm thấy mã giảm giá." };
  await prisma.voucher.update({ where: { id: v.id }, data: { isActive: !v.isActive } });
  revalidatePath("/admin/ma-giam-gia");
  return { ok: true };
}

/** Xóa mã chưa từng được dùng trong đơn nào */
export async function deleteVoucherAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const id = String(formData.get("id"));
  const used = await prisma.order.count({ where: { voucherId: id } });
  if (used > 0) return { error: "Mã đã có đơn sử dụng nên không xóa được. Bạn tắt mã thay thế." };
  await prisma.voucher.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/ma-giam-gia");
  return { ok: true, message: "Đã xóa mã giảm giá." };
}

// ===================== 07.7 Đơn và lịch đặt =====================

/** Admin hủy lịch đặt khi có tranh chấp, nhập số tiền hoàn (ghi nhận hoàn ngay nếu > 0) */
export async function adminCancelBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const booking = await prisma.booking.findUnique({ where: { id: String(formData.get("bookingId")) } });
  if (!booking) return { error: "Không tìm thấy lịch đặt." };
  if (!canTransition(booking.status, "CANCELLED", "ADMIN")) return { error: "Lịch đặt ở trạng thái này không hủy được." };
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 5) return { fieldErrors: { reason: "Bạn ghi lý do hủy (ít nhất 5 ký tự)" } };
  const amount = parseMoney(formData.get("refundAmount"));
  if (amount == null) return { fieldErrors: { refundAmount: "Bạn nhập số tiền hoàn (nhập 0 nếu không hoàn)" } };
  if (amount > booking.totalAmount) return { fieldErrors: { refundAmount: `Tối đa ${formatVND(booking.totalAmount)}` } };
  const now = new Date();
  try {
    await prisma.$transaction(async (tx) => {
      await changeBookingStatus(tx, {
        bookingId: booking.id,
        from: booking.status as "PENDING" | "CONFIRMED",
        to: "CANCELLED",
        actor: "ADMIN",
        userId: admin.id,
        note: `Admin hủy: ${reason.slice(0, 500)}. Hoàn ${formatVND(amount)}`,
        extra: { cancelledAt: now, cancelledBy: admin.id, cancelReason: reason.slice(0, 500) },
      });
      if (amount > 0) await recordRefund(tx, { bookingId: booking.id, amount, note: `Admin hủy: ${reason.slice(0, 200)}` });
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/admin/don-hang", "layout");
  return { ok: true, message: "Đã hủy lịch đặt." };
}

/** Ghi nhận đã hoàn tiền cho lịch đặt bị hủy/từ chối */
export async function recordRefundAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const booking = await prisma.booking.findUnique({ where: { id: String(formData.get("bookingId")) } });
  if (!booking) return { error: "Không tìm thấy lịch đặt." };
  if (booking.status !== "CANCELLED" && booking.status !== "REJECTED") {
    return { error: "Chỉ hoàn tiền cho lịch đặt đã hủy hoặc bị từ chối." };
  }
  const amount = parseMoney(formData.get("amount"));
  if (!amount) return { fieldErrors: { amount: "Bạn nhập số tiền đã hoàn" } };
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);
  try {
    await prisma.$transaction((tx) => recordRefund(tx, { bookingId: booking.id, amount, note: note || undefined }));
  } catch (e) {
    return { fieldErrors: { amount: (e as Error).message } };
  }
  revalidatePath("/admin/don-hang", "layout");
  return { ok: true, message: "Đã ghi nhận hoàn tiền." };
}

// ===================== 07.8 Đối soát =====================

export async function markPayoutPaidAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return NOT_ADMIN;
  const ref = String(formData.get("transferReference") ?? "").trim();
  if (ref.length < 4) return { fieldErrors: { transferReference: "Bạn nhập mã giao dịch chuyển khoản (ít nhất 4 ký tự)" } };
  const res = await prisma.providerPayout.updateMany({
    where: { id: String(formData.get("id")), status: "PENDING" },
    data: { status: "PAID", paidAt: new Date(), paidBy: admin.id, transferReference: ref.slice(0, 100) },
  });
  if (res.count !== 1) return { error: "Kỳ đối soát đã được xác nhận trước đó." };
  revalidatePath("/admin/doi-soat");
  return { ok: true, message: "Đã xác nhận chuyển khoản." };
}
