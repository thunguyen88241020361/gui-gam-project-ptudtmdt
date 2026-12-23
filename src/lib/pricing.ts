import type { PricingUnit } from "./constants";

// Cách tính tiền theo PROJECT_SPEC mục 7.1 và 7.3. Mọi số tiền là số nguyên VND, làm tròn xuống.

export type PriceableService = {
  price: number;
  salePrice: number | null;
  saleStartsAt: Date | null;
  saleEndsAt: Date | null;
};

/** Gói đang trong thời gian giá khuyến mãi? */
export function isOnSale(s: PriceableService, now = new Date()): boolean {
  return (
    s.salePrice != null &&
    s.saleStartsAt != null &&
    s.saleEndsAt != null &&
    s.saleStartsAt <= now &&
    now < s.saleEndsAt
  );
}

/** Giá áp dụng mỗi đơn vị tính (mục 7.1) */
export function effectivePrice(s: PriceableService, now = new Date()): number {
  return isOnSale(s, now) ? (s.salePrice as number) : s.price;
}

/** % giảm = round((price − sale_price) / price × 100) */
export function discountPercent(s: PriceableService, now = new Date()): number {
  if (!isOnSale(s, now) || s.price === 0) return 0;
  return Math.round(((s.price - (s.salePrice as number)) / s.price) * 100);
}

/** Thời điểm kết thúc lịch đặt (mục 7.3 bước 1) */
export function computeEndAt(
  startAt: Date,
  unit: PricingUnit | string,
  quantity: number,
  durationMinutes: number | null,
): Date {
  switch (unit) {
    case "HOUR":
      return new Date(startAt.getTime() + quantity * 3_600_000);
    case "SESSION":
    case "VISIT":
      return new Date(startAt.getTime() + (durationMinutes ?? 60) * 60_000);
    case "MONTH": {
      const end = new Date(startAt);
      end.setUTCMonth(end.getUTCMonth() + quantity);
      return end;
    }
    default:
      throw new Error(`Đơn vị tính không hợp lệ: ${unit}`);
  }
}

/** Số lượng hợp lệ của gói: SESSION/VISIT luôn 1; HOUR/MONTH trong [min, max] */
export function quantityRange(s: { pricingUnit: string; minQuantity: number; maxQuantity: number | null }) {
  if (s.pricingUnit === "SESSION" || s.pricingUnit === "VISIT") return { min: 1, max: 1 };
  const max = s.maxQuantity ?? (s.pricingUnit === "MONTH" ? 12 : 12);
  return { min: s.minQuantity, max: Math.max(max, s.minQuantity) };
}

export function clampQuantity(
  s: { pricingUnit: string; minQuantity: number; maxQuantity: number | null },
  q: number,
): number {
  const { min, max } = quantityRange(s);
  if (!Number.isFinite(q)) return min;
  return Math.min(max, Math.max(min, Math.floor(q)));
}

export type LineAmounts = {
  listUnitPrice: number;
  unitPrice: number;
  quantity: number;
  listAmount: number;
  subtotalAmount: number;
  saleDiscountAmount: number;
};

/** Mục 7.3 bước 2 */
export function computeLine(s: PriceableService, quantity: number, now = new Date()): LineAmounts {
  const unitPrice = effectivePrice(s, now);
  return {
    listUnitPrice: s.price,
    unitPrice,
    quantity,
    listAmount: s.price * quantity,
    subtotalAmount: unitPrice * quantity,
    saleDiscountAmount: (s.price - unitPrice) * quantity,
  };
}

export type VoucherLike = {
  discountType: string;
  discountValue: number | { toString(): string };
  maxDiscountAmount: number | null;
};

/** Mức giảm của mã (mục 7.3 bước 3), không vượt tổng subtotal */
export function computeVoucherDiscount(v: VoucherLike, subtotalSum: number): number {
  const value = Number(v.discountValue);
  let discount =
    v.discountType === "PERCENT" ? Math.floor((subtotalSum * value) / 100) : Math.floor(value);
  if (v.discountType === "PERCENT" && v.maxDiscountAmount != null) {
    discount = Math.min(discount, v.maxDiscountAmount);
  }
  return Math.max(0, Math.min(discount, subtotalSum));
}

/** Chia mức giảm theo tỉ lệ subtotal, phần lẻ dồn vào dòng cuối */
export function splitDiscount(subtotals: number[], discount: number): number[] {
  const sum = subtotals.reduce((a, b) => a + b, 0);
  if (sum === 0 || discount === 0) return subtotals.map(() => 0);
  const parts = subtotals.map((s) => Math.floor((discount * s) / sum));
  const used = parts.reduce((a, b) => a + b, 0);
  parts[parts.length - 1] += discount - used;
  return parts;
}

/** Hoa hồng (mục 7.3 bước 4) */
export function computeCommission(calcType: string, rateValue: number, subtotal: number): number {
  if (calcType === "FIXED") return Math.min(Math.floor(rateValue), subtotal);
  return Math.floor((subtotal * rateValue) / 100);
}

/** Số tiền được hoàn khi khách hủy (mục 7.5) */
export function computeCancelRefund(
  booking: { startAt: Date; totalAmount: number },
  order: { freeCancelHours: number; lateCancelRefundPercent: number },
  now = new Date(),
): { percent: number; amount: number } {
  const hoursBefore = (booking.startAt.getTime() - now.getTime()) / 3_600_000;
  const percent = hoursBefore >= order.freeCancelHours ? 100 : order.lateCancelRefundPercent;
  return { percent, amount: Math.floor((booking.totalAmount * percent) / 100) };
}
