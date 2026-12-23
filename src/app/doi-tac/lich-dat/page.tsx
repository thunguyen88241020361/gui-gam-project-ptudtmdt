import { ComingSoon } from "@/components/common/ComingSoon";

export const metadata = { title: "Quản lý lịch đặt" };

export default function Page() {
  return <ComingSoon code="08.5" title="Quản lý lịch đặt" owner="thành viên D" notes={["Dùng chung getBookings({ providerId, status }) trong src/lib/bookings.ts", "Dùng chung BookingStatusTabs, BookingStatusBadge, BookingSummary trong src/components/booking/", "Đổi trạng thái bằng changeBookingStatus() + canTransition(from, to, 'PROVIDER'); chọn nhân viên phải chạy checkSlot() trong src/lib/availability.ts"]} />;
}
