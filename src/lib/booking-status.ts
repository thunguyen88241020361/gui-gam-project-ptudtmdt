import type { Role } from "./constants";

// Trạng thái lịch đặt (PROJECT_SPEC mục 7.6, DESIGN.md). Dùng chung cho trang 06 (khách) và 08.5 (đối tác).

export const BOOKING_STATUSES = [
  "PENDING_PAYMENT",
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
  "EXPIRED",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_STATUS_META: Record<BookingStatus, { label: string; className: string }> = {
  PENDING_PAYMENT: { label: "Chờ thanh toán", className: "bg-orange-100 text-orange-700" },
  PENDING: { label: "Chờ xác nhận", className: "bg-amber-100 text-amber-700" },
  CONFIRMED: { label: "Đã xác nhận", className: "bg-blue-100 text-blue-700" },
  COMPLETED: { label: "Hoàn thành", className: "bg-green-100 text-green-700" },
  REJECTED: { label: "Bị từ chối", className: "bg-red-100 text-red-700" },
  CANCELLED: { label: "Đã hủy", className: "bg-slate-200 text-slate-600" },
  EXPIRED: { label: "Hết hạn", className: "bg-slate-200 text-slate-600" },
};

export function isBookingStatus(s: string | null | undefined): s is BookingStatus {
  return !!s && (BOOKING_STATUSES as readonly string[]).includes(s);
}

/** Trạng thái còn giữ lịch nhân viên (dùng khi kiểm tra trùng lịch) */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["PENDING_PAYMENT", "PENDING", "CONFIRMED", "COMPLETED"];

/** "SYSTEM" = hệ thống tự đổi (IPN, hết hạn, quá hạn xác nhận) */
export type Actor = Role | "SYSTEM";

const TRANSITIONS: Record<BookingStatus, Partial<Record<BookingStatus, Actor[]>>> = {
  PENDING_PAYMENT: { PENDING: ["SYSTEM"], EXPIRED: ["SYSTEM"] },
  PENDING: {
    CONFIRMED: ["PROVIDER"],
    REJECTED: ["PROVIDER", "SYSTEM"],
    CANCELLED: ["CUSTOMER", "ADMIN"],
  },
  CONFIRMED: { COMPLETED: ["PROVIDER"], CANCELLED: ["CUSTOMER", "ADMIN"] },
  COMPLETED: {},
  REJECTED: {},
  CANCELLED: {},
  EXPIRED: {},
};

/**
 * Kiểm tra một vai trò có được chuyển lịch đặt từ `from` sang `to` không.
 * Chỉ kiểm tra luồng trạng thái; điều kiện khác (đã chọn nhân viên, đã qua giờ kết thúc,
 * chưa tới giờ bắt đầu…) do nơi gọi kiểm tra thêm.
 */
export function canTransition(from: string, to: string, actor: Actor): boolean {
  if (!isBookingStatus(from) || !isBookingStatus(to)) return false;
  return TRANSITIONS[from][to]?.includes(actor) ?? false;
}

/** Các tab lọc theo trạng thái (06 và 08.5) */
export const BOOKING_TABS: { key: "ALL" | BookingStatus; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "PENDING_PAYMENT", label: "Chờ thanh toán" },
  { key: "PENDING", label: "Chờ xác nhận" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "COMPLETED", label: "Hoàn thành" },
  { key: "CANCELLED", label: "Đã hủy" },
  { key: "REJECTED", label: "Bị từ chối" },
  { key: "EXPIRED", label: "Hết hạn" },
];
