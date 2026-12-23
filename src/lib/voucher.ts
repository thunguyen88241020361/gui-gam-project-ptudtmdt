import type { Voucher } from "@prisma/client";
import { prisma } from "./prisma";
import { computeVoucherDiscount } from "./pricing";
import { formatVND } from "./format";

// Kiểm tra mã giảm giá (PROJECT_SPEC 7.3 bước 3). Tối đa 1 mã/đơn.

export type VoucherCheck = { ok: true; voucher: Voucher; discount: number } | { ok: false; error: string };

export async function validateVoucher(params: {
  code: string;
  customerId: string;
  providerId: string;
  subtotalSum: number;
  now?: Date;
}): Promise<VoucherCheck> {
  const now = params.now ?? new Date();
  const code = params.code.trim().toUpperCase();
  if (!code) return { ok: false, error: "Bạn chưa nhập mã giảm giá." };

  const voucher = await prisma.voucher.findUnique({ where: { code } });
  if (!voucher || !voucher.isActive) return { ok: false, error: "Mã giảm giá không tồn tại hoặc đã ngừng áp dụng." };
  if (now < voucher.startsAt) return { ok: false, error: "Mã giảm giá chưa tới thời gian áp dụng." };
  if (now >= voucher.endsAt) return { ok: false, error: "Mã giảm giá đã hết hạn." };
  if (voucher.providerId && voucher.providerId !== params.providerId) {
    return { ok: false, error: "Mã giảm giá không áp dụng cho đơn vị này." };
  }
  if (params.subtotalSum < voucher.minOrderAmount) {
    return { ok: false, error: `Đơn cần tối thiểu ${formatVND(voucher.minOrderAmount)} để dùng mã này.` };
  }
  // Số lượt đã dùng: đơn có mã này và payment_status không thuộc EXPIRED, REFUNDED
  const usedStatuses = { notIn: ["EXPIRED", "REFUNDED"] };
  if (voucher.usageLimitTotal != null) {
    const used = await prisma.order.count({ where: { voucherId: voucher.id, paymentStatus: usedStatuses } });
    if (used >= voucher.usageLimitTotal) return { ok: false, error: "Mã giảm giá đã hết lượt sử dụng." };
  }
  const usedByUser = await prisma.order.count({
    where: { voucherId: voucher.id, customerId: params.customerId, paymentStatus: usedStatuses },
  });
  if (usedByUser >= voucher.usageLimitPerUser) return { ok: false, error: "Bạn đã dùng hết lượt của mã này." };

  return { ok: true, voucher, discount: computeVoucherDiscount(voucher, params.subtotalSum) };
}
