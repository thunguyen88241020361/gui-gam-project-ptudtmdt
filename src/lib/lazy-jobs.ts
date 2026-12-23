import { prisma } from "./prisma";
import { getSettings } from "./settings";

// Xử lý "lười" (PROJECT_SPEC 7.4 bước 5, 7.5): chạy ngay trước khi kiểm tra lịch trống
// hoặc hiển thị danh sách lịch đặt, không phụ thuộc tác vụ chạy định kỳ.
export async function runLazyJobs(now = new Date()) {
  await expireUnpaidOrders(now);
  await rejectUnconfirmedBookings(now);
}

/** Đơn quá hạn thanh toán → EXPIRED, các lịch đặt PENDING_PAYMENT → EXPIRED (nhả lịch nhân viên). */
export async function expireUnpaidOrders(now = new Date()) {
  const overdue = await prisma.order.findMany({
    where: { paymentStatus: "UNPAID", paymentExpiresAt: { lt: now } },
    select: { id: true },
  });
  if (overdue.length === 0) return;
  const orderIds = overdue.map((o) => o.id);
  const bookings = await prisma.booking.findMany({
    where: { orderId: { in: orderIds }, status: "PENDING_PAYMENT" },
    select: { id: true },
  });
  await prisma.$transaction([
    prisma.order.updateMany({
      where: { id: { in: orderIds }, paymentStatus: "UNPAID" },
      data: { paymentStatus: "EXPIRED" },
    }),
    prisma.booking.updateMany({
      where: { id: { in: bookings.map((b) => b.id) }, status: "PENDING_PAYMENT" },
      data: { status: "EXPIRED" },
    }),
    prisma.bookingStatusHistory.createMany({
      data: bookings.map((b) => ({
        bookingId: b.id,
        fromStatus: "PENDING_PAYMENT",
        toStatus: "EXPIRED",
        note: "Quá hạn thanh toán",
      })),
    }),
  ]);
}

/** Lịch đặt PENDING quá hạn xác nhận → REJECTED (hoàn 100%, admin ghi nhận hoàn tiền). */
export async function rejectUnconfirmedBookings(now = new Date()) {
  const settings = await getSettings();
  const deadline = new Date(now.getTime() - settings["booking.provider_confirm_hours"] * 3_600_000);
  const overdue = await prisma.booking.findMany({
    where: { status: "PENDING", order: { paidAt: { lt: deadline } } },
    select: { id: true },
  });
  if (overdue.length === 0) return;
  const ids = overdue.map((b) => b.id);
  await prisma.$transaction([
    prisma.booking.updateMany({
      where: { id: { in: ids }, status: "PENDING" },
      data: { status: "REJECTED", rejectReason: "Đơn vị không xác nhận đúng hạn" },
    }),
    prisma.bookingStatusHistory.createMany({
      data: ids.map((id) => ({
        bookingId: id,
        fromStatus: "PENDING",
        toStatus: "REJECTED",
        note: "Quá hạn xác nhận, hoàn 100%",
      })),
    }),
  ]);
}
