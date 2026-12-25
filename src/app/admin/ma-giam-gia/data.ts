import { prisma } from "@/lib/prisma";
import { toVnDateTimeInput } from "@/lib/format";
import type { VoucherFormValues } from "./VoucherForm";

/** Trạng thái thanh toán được tính là đã dùng mã (PROJECT_SPEC mục 5F) */
export const VOUCHER_USED_WHERE = { paymentStatus: { notIn: ["EXPIRED", "REFUNDED"] } };

export async function getApprovedProviders() {
  return prisma.provider.findMany({ where: { status: "APPROVED" }, select: { id: true, name: true }, orderBy: { name: "asc" } });
}

export function emptyVoucher(): VoucherFormValues {
  const now = new Date();
  return {
    code: "",
    name: "",
    description: "",
    discountType: "PERCENT",
    discountValue: "",
    maxDiscountAmount: "",
    minOrderAmount: "0",
    providerId: "",
    usageLimitTotal: "",
    usageLimitPerUser: "1",
    startsAt: toVnDateTimeInput(now),
    endsAt: toVnDateTimeInput(new Date(now.getTime() + 30 * 86_400_000)),
    usedCount: 0,
  };
}

export async function getVoucherFormValues(id: string): Promise<VoucherFormValues | null> {
  const v = await prisma.voucher.findUnique({ where: { id } });
  if (!v) return null;
  const usedCount = await prisma.order.count({ where: { voucherId: id } });
  return {
    id: v.id,
    code: v.code,
    name: v.name,
    description: v.description ?? "",
    discountType: v.discountType,
    discountValue: String(Number(v.discountValue)),
    maxDiscountAmount: v.maxDiscountAmount ? String(v.maxDiscountAmount) : "",
    minOrderAmount: String(v.minOrderAmount),
    providerId: v.providerId ?? "",
    usageLimitTotal: v.usageLimitTotal ? String(v.usageLimitTotal) : "",
    usageLimitPerUser: String(v.usageLimitPerUser),
    startsAt: toVnDateTimeInput(v.startsAt),
    endsAt: toVnDateTimeInput(v.endsAt),
    usedCount,
  };
}
