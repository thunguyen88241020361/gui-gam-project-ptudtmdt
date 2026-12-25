import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { canTransition, isBookingStatus, type Actor, type BookingStatus } from "./booking-status";
import { runLazyJobs } from "./lazy-jobs";

// Truy vấn và đổi trạng thái lịch đặt, dùng chung cho 06/18 (khách) và 08.5 (đối tác), 07.7 (admin).

export const bookingListInclude = {
  order: {
    select: {
      id: true,
      orderCode: true,
      recipientName: true,
      fullAddress: true,
      paymentStatus: true,
      paymentExpiresAt: true,
      contactName: true,
      contactPhone: true,
      paidAt: true,
      recipientBirthYear: true,
      recipientGender: true,
      recipientMobilityLevel: true,
      recipientMedicalNotes: true,
      customerNote: true,
    },
  },
  provider: { select: { id: true, name: true, slug: true, logoUrl: true } },
  service: { select: { id: true, name: true, imageUrl: true, categoryId: true } },
  caregiver: { select: { id: true, fullName: true, avatarUrl: true, phone: true } },
  review: { select: { id: true } },
} satisfies Prisma.BookingInclude;

export type BookingListItem = Prisma.BookingGetPayload<{ include: typeof bookingListInclude }>;

/**
 * Danh sách lịch đặt của 1 khách hoặc 1 đơn vị, lọc theo trạng thái, mới nhất lên đầu.
 * Truyền đúng một trong customerId / providerId (để không lộ dữ liệu của người khác).
 */
export async function getBookings(params: {
  customerId?: string;
  providerId?: string;
  status?: string | null;
  orderCode?: string | null;
}): Promise<BookingListItem[]> {
  if (!params.customerId && !params.providerId) throw new Error("getBookings cần customerId hoặc providerId");
  await runLazyJobs();
  const where: Prisma.BookingWhereInput = {
    ...(params.customerId ? { customerId: params.customerId } : {}),
    ...(params.providerId ? { providerId: params.providerId } : {}),
    ...(isBookingStatus(params.status) ? { status: params.status } : {}),
    ...(params.orderCode ? { order: { orderCode: params.orderCode } } : {}),
  };
  return prisma.booking.findMany({
    where,
    include: bookingListInclude,
    orderBy: [{ createdAt: "desc" }, { bookingCode: "asc" }],
  });
}

/** Đếm số lịch đặt theo trạng thái (hiện số trên tab) */
export async function countBookingsByStatus(params: { customerId?: string; providerId?: string }) {
  const rows = await prisma.booking.groupBy({
    by: ["status"],
    where: params.customerId ? { customerId: params.customerId } : { providerId: params.providerId },
    _count: { _all: true },
  });
  const counts: Record<string, number> = { ALL: 0 };
  for (const r of rows) {
    counts[r.status] = r._count._all;
    counts.ALL += r._count._all;
  }
  return counts;
}

/**
 * Đổi trạng thái 1 lịch đặt + ghi lịch sử, trong transaction.
 * `extra` là các cột cập nhật thêm (confirmedAt, cancelReason…).
 */
export async function changeBookingStatus(
  tx: Prisma.TransactionClient,
  params: {
    bookingId: string;
    from: BookingStatus;
    to: BookingStatus;
    actor: Actor;
    userId: string | null;
    note?: string;
    extra?: Prisma.BookingUncheckedUpdateManyInput;
  },
) {
  if (!canTransition(params.from, params.to, params.actor)) {
    throw new Error(`Không thể chuyển lịch đặt từ ${params.from} sang ${params.to}.`);
  }
  // Điều kiện status = from để tránh 2 thao tác đồng thời cùng đổi 1 lịch đặt
  const res = await tx.booking.updateMany({
    where: { id: params.bookingId, status: params.from },
    data: { status: params.to, ...params.extra },
  });
  if (res.count !== 1) throw new Error("Trạng thái lịch đặt đã thay đổi, vui lòng tải lại trang.");
  await tx.bookingStatusHistory.create({
    data: {
      bookingId: params.bookingId,
      fromStatus: params.from,
      toStatus: params.to,
      changedBy: params.userId,
      note: params.note,
    },
  });
}
