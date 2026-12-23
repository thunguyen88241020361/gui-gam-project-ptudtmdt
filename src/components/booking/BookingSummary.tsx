import { CalendarClock, MapPin, UserRound, HeartHandshake, Building2 } from "lucide-react";
import type { BookingListItem } from "@/lib/bookings";
import { formatTimeRange, formatVND } from "@/lib/format";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { BookingStatusBadge } from "./BookingStatusBadge";

/**
 * Tóm tắt 1 lịch đặt: dịch vụ, ngày giờ, người được chăm sóc, tổng tiền.
 * Dùng chung 06 (perspective "customer": hiện đơn vị) và 08.5 ("provider": hiện người liên hệ).
 * Nút thao tác của từng trang truyền qua `actions`.
 */
export function BookingSummary({
  booking: b,
  perspective,
  actions,
  badge,
}: {
  booking: BookingListItem;
  perspective: "customer" | "provider";
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] text-slate-500">
            Mã lịch {b.bookingCode}
            {badge}
          </p>
          <h3 className="title mt-0.5">{b.serviceName}</h3>
        </div>
        <BookingStatusBadge status={b.status} />
      </div>
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-[15px] text-slate-600 md:grid-cols-2">
        <li className="flex items-start gap-2">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden />
          <span>
            {formatTimeRange(b.startAt, b.endAt)} · {b.quantity} {PRICING_UNIT_LABEL[b.pricingUnit]}
          </span>
        </li>
        {perspective === "customer" ? (
          <li className="flex items-start gap-2">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden />
            <span>{b.provider.name}</span>
          </li>
        ) : (
          <li className="flex items-start gap-2">
            <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden />
            <span>
              Liên hệ: {b.order.contactName} · {b.order.contactPhone}
            </span>
          </li>
        )}
        <li className="flex items-start gap-2">
          <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden />
          <span>
            Chăm sóc: {b.order.recipientName} · Nhân viên: {b.caregiver?.fullName ?? <i>chưa phân công</i>}
          </span>
        </li>
        <li className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden />
          <span className="line-clamp-2">{b.order.fullAddress}</span>
        </li>
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <p className="text-[15px]">
          Tổng tiền <b className="text-lg text-blue-600">{formatVND(b.totalAmount)}</b>
        </p>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
