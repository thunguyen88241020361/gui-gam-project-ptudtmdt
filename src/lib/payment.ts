import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { changeBookingStatus } from "./bookings";

export type ConfirmResult = { RspCode: string; Message: string };

/**
 * Ghi nhận kết quả thanh toán (PROJECT_SPEC 7.7 bước 2). Gọi từ IPN của VNPay — căn cứ duy nhất.
 * Idempotent: giao dịch đã xử lý thì không ghi nhận lần hai.
 */
export async function confirmPayment(input: {
  txnRef: string;
  amount: number; // VND (đã chia 100)
  success: boolean;
  responseCode: string;
  gatewayTxnNo?: string;
  bankCode?: string;
  raw: Record<string, string>;
}): Promise<ConfirmResult> {
  const payment = await prisma.payment.findUnique({ where: { txnRef: input.txnRef }, include: { order: true } });
  if (!payment || payment.type !== "PAYMENT") return { RspCode: "01", Message: "Order not found" };
  if (payment.amount !== input.amount) return { RspCode: "04", Message: "Invalid amount" };
  if (payment.status !== "PENDING") return { RspCode: "02", Message: "Order already confirmed" };

  const common = {
    gatewayTxnNo: input.gatewayTxnNo ?? null,
    bankCode: input.bankCode ?? null,
    responseCode: input.responseCode,
    rawResponse: input.raw as Prisma.InputJsonValue,
  };

  if (!input.success) {
    await prisma.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { ...common, status: "FAILED" } });
    return { RspCode: "00", Message: "Confirm Success" };
  }

  await prisma.$transaction(async (tx) => {
    const now = new Date();
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: { ...common, status: "SUCCEEDED", paidAt: now },
    });
    if (updated.count !== 1) return;
    // Đơn đã hết hạn (lịch đã nhả) mà tiền vẫn về: chỉ ghi nhận giao dịch, admin xử lý hoàn tiền ở trang 07.7.
    const order = await tx.order.findUniqueOrThrow({ where: { id: payment.orderId } });
    if (order.paymentStatus !== "UNPAID") return;
    await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: "PAID", paidAt: now } });
    const bookings = await tx.booking.findMany({ where: { orderId: payment.orderId, status: "PENDING_PAYMENT" }, select: { id: true } });
    for (const b of bookings) {
      await changeBookingStatus(tx, {
        bookingId: b.id,
        from: "PENDING_PAYMENT",
        to: "PENDING",
        actor: "SYSTEM",
        userId: null,
        note: "Thanh toán VNPay thành công",
      });
    }
  });
  return { RspCode: "00", Message: "Confirm Success" };
}
