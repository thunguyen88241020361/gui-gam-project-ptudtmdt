"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomerOrNull } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { changeBookingStatus } from "@/lib/bookings";
import { computeCancelRefund } from "@/lib/pricing";
import { formatVND } from "@/lib/format";
import { canTransition } from "@/lib/booking-status";

export type ActionResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } | null;

/** Khách hủy 1 lịch đặt (PROJECT_SPEC 7.5). Tiền hoàn do admin ghi nhận sau. */
export async function cancelBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await getCustomerOrNull();
  if (!user) return { error: "Bạn cần đăng nhập lại." };
  const booking = await prisma.booking.findFirst({
    where: { id: String(formData.get("bookingId")), customerId: user.id },
    include: { order: true },
  });
  if (!booking) return { error: "Không tìm thấy lịch hẹn." };
  const now = new Date();
  if (!canTransition(booking.status, "CANCELLED", "CUSTOMER")) return { error: "Lịch hẹn ở trạng thái này không hủy được." };
  if (booking.startAt <= now) return { error: "Lịch hẹn đã tới giờ bắt đầu nên không hủy được. Bạn liên hệ hỗ trợ nhé." };

  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500) || "Khách hủy lịch";
  const refund = computeCancelRefund(booking, booking.order, now);
  try {
    await prisma.$transaction((tx) =>
      changeBookingStatus(tx, {
        bookingId: booking.id,
        from: booking.status as "PENDING" | "CONFIRMED",
        to: "CANCELLED",
        actor: "CUSTOMER",
        userId: user.id,
        note: `${reason}. Được hoàn ${refund.percent}% = ${formatVND(refund.amount)}`,
        extra: { cancelledAt: now, cancelledBy: user.id, cancelReason: reason },
      }),
    );
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/tai-khoan/lich-hen", "layout");
  return { ok: true };
}

const reviewSchema = z.object({
  bookingId: z.string().uuid(),
  providerRating: z.coerce.number().int().min(1, "Bạn chọn số sao cho đơn vị nhé").max(5),
  providerComment: z.string().trim().max(1000, "Nhận xét tối đa 1000 ký tự").optional(),
  caregiverRating: z.coerce.number().int().min(0).max(5).optional(),
  caregiverComment: z.string().trim().max(1000, "Nhận xét tối đa 1000 ký tự").optional(),
});

/** Popup 13: đánh giá đơn vị + nhân viên cho lịch đặt COMPLETED (PROJECT_SPEC 7.8) */
export async function submitReviewAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await getCustomerOrNull();
  if (!user) return { error: "Bạn cần đăng nhập lại." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { fieldErrors: fe };
  }
  const d = parsed.data;
  const booking = await prisma.booking.findFirst({ where: { id: d.bookingId, customerId: user.id }, include: { review: true } });
  if (!booking) return { error: "Không tìm thấy lịch hẹn." };
  if (booking.status !== "COMPLETED") return { error: "Chỉ đánh giá được lịch hẹn đã hoàn thành." };
  if (booking.review) return { error: "Bạn đã đánh giá lịch hẹn này rồi." };
  const settings = await getSettings();
  const days = settings["review.allow_days_after_completed"];
  if (booking.completedAt && Date.now() - booking.completedAt.getTime() > days * 86_400_000) {
    return { error: `Đã quá ${days} ngày kể từ khi hoàn thành nên không đánh giá được nữa.` };
  }
  if (booking.caregiverId && !d.caregiverRating) return { fieldErrors: { caregiverRating: "Bạn chọn số sao cho nhân viên nhé" } };

  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        bookingId: booking.id,
        customerId: user.id,
        providerId: booking.providerId,
        caregiverId: booking.caregiverId,
        providerRating: d.providerRating,
        providerComment: d.providerComment || null,
        caregiverRating: booking.caregiverId ? d.caregiverRating : null,
        caregiverComment: booking.caregiverId ? d.caregiverComment || null : null,
      },
    });
    // Tính lại điểm trung bình (không tính đánh giá bị ẩn)
    const p = await tx.review.aggregate({
      where: { providerId: booking.providerId, isHidden: false },
      _avg: { providerRating: true },
      _count: { _all: true },
    });
    await tx.provider.update({
      where: { id: booking.providerId },
      data: { ratingAvg: Math.round((p._avg.providerRating ?? 0) * 10) / 10, ratingCount: p._count._all },
    });
    if (booking.caregiverId) {
      const c = await tx.review.aggregate({
        where: { caregiverId: booking.caregiverId, isHidden: false, caregiverRating: { not: null } },
        _avg: { caregiverRating: true },
        _count: { caregiverRating: true },
      });
      await tx.caregiver.update({
        where: { id: booking.caregiverId },
        data: { ratingAvg: Math.round((c._avg.caregiverRating ?? 0) * 10) / 10, ratingCount: c._count.caregiverRating },
      });
    }
  });
  revalidatePath("/tai-khoan/lich-hen", "layout");
  return { ok: true };
}
