import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { computeEndAt, computeLine, isOnSale, splitDiscount } from "./pricing";
import { validateVoucher } from "./voucher";

// Giỏ hàng (PROJECT_SPEC 7.9): mỗi khách 1 giỏ, mọi dòng cùng 1 đơn vị.
// Mã giảm giá đang áp dụng lưu tạm trong cookie, server kiểm tra lại mỗi lần tính tiền.

export const VOUCHER_COOKIE = "gg_voucher";

export async function getCartCount(customerId: string) {
  return prisma.cartItem.count({ where: { customerId } });
}

export async function getCart(customerId: string, now = new Date()) {
  const items = await prisma.cartItem.findMany({
    where: { customerId },
    orderBy: { createdAt: "asc" },
    include: {
      service: true,
      caregiver: { select: { id: true, fullName: true, avatarUrl: true } },
      provider: {
        select: { id: true, name: true, slug: true, logoUrl: true, cancellationPolicy: true, status: true },
      },
    },
  });

  const lines = items.map((item) => {
    const amounts = computeLine(item.service, item.quantity, now);
    const endAt = computeEndAt(item.startAt, item.service.pricingUnit, item.quantity, item.service.durationMinutes);
    const problem =
      item.service.status !== "ACTIVE" || item.provider.status !== "APPROVED"
        ? "Gói dịch vụ đã ngừng cung cấp, vui lòng xóa khỏi giỏ."
        : null;
    return { ...item, amounts, endAt, onSale: isOnSale(item.service, now), problem };
  });

  const listAmount = lines.reduce((s, l) => s + l.amounts.listAmount, 0);
  const subtotalSum = lines.reduce((s, l) => s + l.amounts.subtotalAmount, 0);
  const saleDiscount = lines.reduce((s, l) => s + l.amounts.saleDiscountAmount, 0);

  const provider = lines[0]?.provider ?? null;
  const code = (await cookies()).get(VOUCHER_COOKIE)?.value ?? "";
  let voucher: { code: string; discount: number; name: string } | null = null;
  let voucherError: string | null = null;
  if (code && provider) {
    const check = await validateVoucher({ code, customerId, providerId: provider.id, subtotalSum, now });
    if (check.ok) voucher = { code: check.voucher.code, discount: check.discount, name: check.voucher.name };
    else voucherError = check.error;
  }
  const voucherDiscount = voucher?.discount ?? 0;
  const voucherSplit = splitDiscount(
    lines.map((l) => l.amounts.subtotalAmount),
    voucherDiscount,
  );

  return {
    lines,
    provider,
    summary: {
      listAmount,
      saleDiscount,
      subtotalSum,
      voucherDiscount,
      total: subtotalSum - voucherDiscount,
      voucherSplit,
    },
    voucher,
    voucherCode: code,
    voucherError,
  };
}

export type Cart = Awaited<ReturnType<typeof getCart>>;
