import type { Prisma } from "@prisma/client";
import { computeCancelRefund } from "./pricing";

// Hoàn tiền theo từng lịch đặt (PROJECT_SPEC 7.5). Phiên bản 1.0: admin ghi nhận thủ công (MANUAL, SUCCEEDED).

type BookingForRefund = {
  status: string;
  startAt: Date;
  totalAmount: number;
  refundAmount: number;
  cancelledAt: Date | null;
  cancelledBy: string | null;
  customerId: string;
};
type OrderForRefund = { freeCancelHours: number; lateCancelRefundPercent: number; paidAt: Date | null };

/**
 * Số tiền cần hoàn cho 1 lịch đặt theo quy tắc:
 * bị từ chối → 100%; khách hủy → theo thời điểm hủy; admin hủy → null (admin tự nhập lúc hủy).
 */
export function expectedRefund(b: BookingForRefund, o: OrderForRefund): number | null {
  if (!o.paidAt) return 0;
  if (b.status === "REJECTED") return b.totalAmount;
  if (b.status === "CANCELLED") {
    if (b.cancelledBy && b.cancelledBy !== b.customerId) return null;
    return computeCancelRefund(b, o, b.cancelledAt ?? new Date()).amount;
  }
  return 0;
}

/** Ghi 1 giao dịch hoàn tiền cho lịch đặt, cập nhật số đã hoàn của lịch đặt và đơn. */
export async function recordRefund(
  tx: Prisma.TransactionClient,
  params: { bookingId: string; amount: number; note?: string },
) {
  const booking = await tx.booking.findUniqueOrThrow({ where: { id: params.bookingId }, include: { order: true } });
  const amount = Math.floor(params.amount);
  if (amount <= 0) throw new Error("Số tiền hoàn cần lớn hơn 0.");
  if (!booking.order.paidAt) throw new Error("Đơn chưa thanh toán nên không có tiền để hoàn.");
  if (booking.refundAmount + amount > booking.totalAmount) {
    throw new Error("Tổng tiền hoàn không được vượt số tiền khách đã trả cho lịch đặt này.");
  }
  const now = new Date();
  await tx.payment.create({
    data: {
      orderId: booking.orderId,
      bookingId: booking.id,
      gateway: "MANUAL",
      type: "REFUND",
      amount,
      status: "SUCCEEDED",
      txnRef: `RF${booking.bookingCode.replace(/-/g, "")}${now.getTime().toString(36).toUpperCase()}`.slice(0, 50),
      rawResponse: params.note ? { note: params.note } : undefined,
      paidAt: now,
    },
  });
  await tx.booking.update({
    where: { id: booking.id },
    data: { refundAmount: { increment: amount }, refundedAt: now },
  });
  const refunded = booking.order.refundedAmount + amount;
  await tx.order.update({
    where: { id: booking.orderId },
    data: {
      refundedAmount: refunded,
      paymentStatus: refunded >= booking.order.totalAmount ? "REFUNDED" : "PARTIALLY_REFUNDED",
    },
  });
}
