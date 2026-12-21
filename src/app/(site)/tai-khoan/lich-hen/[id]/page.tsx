import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Phone, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { getSettings } from "@/lib/settings";
import { computeCancelRefund } from "@/lib/pricing";
import { BOOKING_STATUS_META, isBookingStatus } from "@/lib/booking-status";
import { formatDateTime, formatPhone, formatTimeRange, formatVND } from "@/lib/format";
import { GENDER_LABEL, MOBILITY_LABEL, PAYMENT_STATUS_LABEL, PRICING_UNIT_LABEL } from "@/lib/constants";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { ReviewDialog } from "@/components/booking/ReviewDialog";
import { ImageBox } from "@/components/ui/ImageBox";
import { StarRow } from "@/components/ui/Stars";
import { ButtonLink } from "@/components/ui/Button";
import { providerHref } from "@/components/provider/ProviderCard";
import { CancelBooking } from "./CancelBooking";

export const metadata = { title: "Chi tiết lịch hẹn" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole("CUSTOMER", `/tai-khoan/lich-hen/${id}`);
  if (!UUID.test(id)) notFound();
  await runLazyJobs();
  const b = await prisma.booking.findFirst({
    where: { id, customerId: user.id },
    include: {
      order: { include: { bookings: { where: { id: { not: id } }, select: { id: true, bookingCode: true, serviceName: true, status: true } } } },
      provider: { select: { id: true, slug: true, name: true, logoUrl: true, phone: true } },
      caregiver: { select: { id: true, fullName: true, avatarUrl: true, phone: true, gender: true, yearsExperience: true } },
      statusHistory: { orderBy: { createdAt: "asc" } },
      review: true,
      payments: { where: { type: "REFUND" } },
    },
  });
  if (!b) notFound();
  const settings = await getSettings();
  const now = new Date();
  const cancellable = ["PENDING", "CONFIRMED"].includes(b.status) && b.startAt > now;
  const refund = computeCancelRefund(b, b.order, now);
  const canReview =
    b.status === "COMPLETED" && !b.review && (!b.completedAt || now.getTime() - b.completedAt.getTime() <= settings["review.allow_days_after_completed"] * 86_400_000);
  // SĐT nhân viên chỉ hiện khi lịch đã được xác nhận
  const showPhone = ["CONFIRMED", "COMPLETED"].includes(b.status);
  const cancelRefund = b.status === "CANCELLED" && b.cancelledAt ? computeCancelRefund(b, b.order, b.cancelledAt) : null;

  return (
    <div className="container-page py-6 pb-24 lg:py-10">
      <Link href="/tai-khoan/lich-hen" className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-blue-600 hover:underline">
        <ChevronLeft className="h-5 w-5" aria-hidden /> Lịch hẹn của tôi
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="h1">{b.serviceName}</h1>
        <BookingStatusBadge status={b.status} />
      </div>
      <p className="mt-1 text-slate-500">
        Mã lịch {b.bookingCode} · Đơn {b.order.orderCode}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card">
            <h2 className="h3">Thông tin lịch hẹn</h2>
            <dl className="mt-4 grid gap-4 text-[15px] sm:grid-cols-2">
              <div>
                <dt className="text-sm text-slate-500">Thời gian</dt>
                <dd className="font-medium text-slate-900">{formatTimeRange(b.startAt, b.endAt)}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Số lượng</dt>
                <dd className="font-medium text-slate-900">
                  {b.quantity} {PRICING_UNIT_LABEL[b.pricingUnit]}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Người được chăm sóc</dt>
                <dd className="font-medium text-slate-900">
                  {b.order.recipientName}
                  {b.order.recipientBirthYear ? ` (${b.order.recipientBirthYear})` : ""}
                  {b.order.recipientGender ? ` · ${GENDER_LABEL[b.order.recipientGender]}` : ""}
                </dd>
                {b.order.recipientMobilityLevel && <dd className="text-sm text-slate-600">{MOBILITY_LABEL[b.order.recipientMobilityLevel]}</dd>}
                {b.order.recipientMedicalNotes && <dd className="text-sm text-slate-600">Lưu ý: {b.order.recipientMedicalNotes}</dd>}
              </div>
              <div>
                <dt className="text-sm text-slate-500">Địa chỉ</dt>
                <dd className="font-medium text-slate-900">{b.order.fullAddress}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Người liên hệ</dt>
                <dd className="font-medium text-slate-900">
                  {b.order.contactName} · {formatPhone(b.order.contactPhone)}
                </dd>
              </div>
              {b.order.customerNote && (
                <div>
                  <dt className="text-sm text-slate-500">Ghi chú</dt>
                  <dd className="text-slate-900">{b.order.customerNote}</dd>
                </div>
              )}
            </dl>
            {b.status === "REJECTED" && b.rejectReason && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Lý do từ chối: {b.rejectReason}. Bạn được hoàn 100% số tiền của lịch này.</p>
            )}
            {b.status === "CANCELLED" && (
              <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm">
                Đã hủy lúc {b.cancelledAt ? formatDateTime(b.cancelledAt) : ""}
                {b.cancelReason ? ` · ${b.cancelReason}` : ""}
                {cancelRefund && b.cancelledBy === user.id && ` · Được hoàn ${cancelRefund.percent}% = ${formatVND(cancelRefund.amount)}`}
              </p>
            )}
          </section>

          <section className="card">
            <h2 className="h3">Đơn vị và nhân viên</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Link href={providerHref(b.provider)} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 hover:border-blue-300">
                <ImageBox src={b.provider.logoUrl} alt="" className="h-12 w-12 rounded-xl" />
                <span>
                  <span className="block font-semibold text-slate-900">{b.provider.name}</span>
                  {b.provider.phone && <span className="text-sm text-slate-600">{formatPhone(b.provider.phone)}</span>}
                </span>
              </Link>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
                <ImageBox src={b.caregiver?.avatarUrl} alt="" kind="avatar" className="h-12 w-12 rounded-full" />
                <span>
                  <span className="block font-semibold text-slate-900">{b.caregiver?.fullName ?? "Chưa phân công nhân viên"}</span>
                  {b.caregiver &&
                    (showPhone && b.caregiver.phone ? (
                      <a href={`tel:${b.caregiver.phone}`} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600">
                        <Phone className="h-4 w-4" aria-hidden /> {formatPhone(b.caregiver.phone)}
                      </a>
                    ) : (
                      <span className="text-sm text-slate-500">Số điện thoại hiện sau khi đơn vị xác nhận</span>
                    ))}
                </span>
              </div>
            </div>
          </section>

          <section className="card">
            <h2 className="h3">Lịch sử trạng thái</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
              {b.statusHistory.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" aria-hidden />
                  <p className="font-semibold text-slate-900">{isBookingStatus(h.toStatus) ? BOOKING_STATUS_META[h.toStatus].label : h.toStatus}</p>
                  <p className="text-[13px] text-slate-500">{formatDateTime(h.createdAt)}</p>
                  {h.note && <p className="text-sm text-slate-600">{h.note}</p>}
                </li>
              ))}
            </ol>
          </section>

          {b.review && (
            <section className="card">
              <h2 className="h3">Đánh giá của bạn</h2>
              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-sm text-slate-500">Đơn vị</p>
                  <StarRow value={b.review.providerRating} />
                  {b.review.providerComment && <p className="mt-1">{b.review.providerComment}</p>}
                </div>
                {b.review.caregiverRating && (
                  <div>
                    <p className="text-sm text-slate-500">Nhân viên</p>
                    <StarRow value={b.review.caregiverRating} />
                    {b.review.caregiverComment && <p className="mt-1">{b.review.caregiverComment}</p>}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h2 className="h3">Thanh toán</h2>
            <dl className="mt-3 space-y-1.5 text-[15px]">
              <div className="flex justify-between"><dt>Giá gốc</dt><dd>{formatVND(b.listUnitPrice * b.quantity)}</dd></div>
              {b.saleDiscountAmount > 0 && <div className="flex justify-between text-red-600"><dt>Giảm giá khuyến mãi</dt><dd>-{formatVND(b.saleDiscountAmount)}</dd></div>}
              {b.voucherDiscountAmount > 0 && <div className="flex justify-between text-red-600"><dt>Mã {b.order.voucherCode}</dt><dd>-{formatVND(b.voucherDiscountAmount)}</dd></div>}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold"><dt>Tổng</dt><dd className="text-blue-600">{formatVND(b.totalAmount)}</dd></div>
              <div className="flex justify-between text-sm text-slate-500"><dt>Trạng thái đơn</dt><dd>{PAYMENT_STATUS_LABEL[b.order.paymentStatus]}</dd></div>
              {b.refundAmount > 0 && <div className="flex justify-between text-sm text-green-700"><dt>Đã hoàn</dt><dd>{formatVND(b.refundAmount)}</dd></div>}
            </dl>
          </div>

          {b.status === "PENDING_PAYMENT" && (
            <ButtonLink href={`/dat-lich/thanh-cong?don=${b.order.orderCode}`} variant="cta" className="w-full">
              Thanh toán
            </ButtonLink>
          )}
          {canReview && (
            <div className="card flex items-center justify-between gap-3">
              <p className="text-sm">
                <Star className="mr-1 inline h-4 w-4 fill-amber-500 text-amber-500" aria-hidden />
                Chia sẻ cảm nhận của bạn
              </p>
              <ReviewDialog bookingId={b.id} providerName={b.provider.name} caregiverName={b.caregiver?.fullName ?? null} serviceName={b.serviceName} />
            </div>
          )}
          {cancellable && <CancelBooking bookingId={b.id} refundPercent={refund.percent} refundAmount={formatVND(refund.amount)} freeHours={b.order.freeCancelHours} />}

          {b.order.bookings.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-slate-900">Lịch khác trong cùng đơn</h2>
              <ul className="mt-2 space-y-2">
                {b.order.bookings.map((o) => (
                  <li key={o.id}>
                    <Link href={`/tai-khoan/lich-hen/${o.id}`} className="flex items-center justify-between gap-2 rounded-xl p-2 text-sm hover:bg-slate-50">
                      <span>
                        <span className="block font-medium text-slate-900">{o.serviceName}</span>
                        <span className="text-[13px] text-slate-500">{o.bookingCode}</span>
                      </span>
                      <BookingStatusBadge status={o.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
