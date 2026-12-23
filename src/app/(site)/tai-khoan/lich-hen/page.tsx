import Link from "next/link";
import { CalendarX2, ChevronRight } from "lucide-react";
import { requireRole } from "@/lib/session";
import { countBookingsByStatus, getBookings } from "@/lib/bookings";
import { isBookingStatus } from "@/lib/booking-status";
import { getSettings } from "@/lib/settings";
import { PageBand } from "@/components/ui/PageBand";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { BookingStatusTabs } from "@/components/booking/BookingStatusTabs";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { ReviewDialog } from "@/components/booking/ReviewDialog";
import { ScrollToHighlight } from "./ScrollToHighlight";

export const metadata = { title: "Lịch hẹn của tôi" };

export default async function MyBookingsPage({ searchParams }: { searchParams: Promise<{ "trang-thai"?: string; don?: string }> }) {
  const sp = await searchParams;
  const user = await requireRole("CUSTOMER", "/tai-khoan/lich-hen");
  const status = isBookingStatus(sp["trang-thai"]) ? sp["trang-thai"] : null;
  const [bookings, counts, settings] = await Promise.all([
    getBookings({ customerId: user.id, status }),
    countBookingsByStatus({ customerId: user.id }),
    getSettings(),
  ]);
  const reviewDays = settings["review.allow_days_after_completed"];
  const canReview = (b: (typeof bookings)[number]) =>
    b.status === "COMPLETED" && !b.review && (!b.completedAt || Date.now() - b.completedAt.getTime() <= reviewDays * 86_400_000);

  return (
    <>
      <PageBand title="Lịch hẹn của tôi" crumbs={[{ label: "Tài khoản" }, { label: "Lịch hẹn của tôi" }]} />
      <div className="container-page py-6 lg:py-8">
        <BookingStatusTabs basePath="/tai-khoan/lich-hen" current={status ?? "ALL"} counts={counts} keep={{ don: sp.don }} />
        {bookings.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={CalendarX2}
              title={status ? "Không có lịch hẹn ở trạng thái này" : "Bạn chưa có lịch hẹn nào"}
              description="Tìm đơn vị chăm sóc phù hợp và đặt lịch chỉ trong vài phút."
              action={<ButtonLink href="/tim-kiem">Tìm dịch vụ chăm sóc</ButtonLink>}
            />
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {bookings.map((b) => {
              const highlighted = !!sp.don && b.order.orderCode === sp.don;
              return (
                <li key={b.id} id={highlighted ? `vua-dat-${b.id}` : undefined} className={`card ${highlighted ? "border-2 border-blue-600" : ""}`}>
                  <BookingSummary
                    booking={b}
                    perspective="customer"
                    badge={highlighted ? <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">Vừa đặt</span> : null}
                    actions={
                      <>
                        {b.status === "PENDING_PAYMENT" && (
                          <ButtonLink href={`/dat-lich/thanh-cong?don=${b.order.orderCode}`} variant="secondary">
                            Thanh toán
                          </ButtonLink>
                        )}
                        {canReview(b) && (
                          <ReviewDialog bookingId={b.id} providerName={b.provider.name} caregiverName={b.caregiver?.fullName ?? null} serviceName={b.serviceName} />
                        )}
                        <Link href={`/tai-khoan/lich-hen/${b.id}`} className="inline-flex min-h-[44px] items-center gap-1 rounded-[10px] px-3 text-[15px] font-semibold text-blue-600 hover:bg-blue-50">
                          Xem chi tiết <ChevronRight className="h-4 w-4" aria-hidden />
                        </Link>
                      </>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
        {sp.don && <ScrollToHighlight />}
      </div>
    </>
  );
}
