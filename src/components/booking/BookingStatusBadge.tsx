import { BOOKING_STATUS_META, isBookingStatus } from "@/lib/booking-status";

/** Badge trạng thái lịch đặt (DESIGN.md): bo tròn, chữ 12px SemiBold, không xuống dòng. Dùng chung 06 và 08.5. */
export function BookingStatusBadge({ status }: { status: string }) {
  const meta = isBookingStatus(status) ? BOOKING_STATUS_META[status] : { label: status, className: "bg-slate-200 text-slate-600" };
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${meta.className}`}>
      {meta.label}
    </span>
  );
}
