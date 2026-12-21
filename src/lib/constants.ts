// Nhãn tiếng Việt cho các giá trị viết HOA trong database.

export type Role = "CUSTOMER" | "PROVIDER" | "ADMIN";
export type PricingUnit = "HOUR" | "SESSION" | "VISIT" | "MONTH";

export const PRICING_UNIT_LABEL: Record<string, string> = {
  HOUR: "giờ",
  SESSION: "buổi",
  VISIT: "lượt",
  MONTH: "tháng",
};

export const GENDER_LABEL: Record<string, string> = { MALE: "Nam", FEMALE: "Nữ", OTHER: "Khác" };

export const MOBILITY_LABEL: Record<string, string> = {
  INDEPENDENT: "Tự đi lại được",
  ASSISTED: "Cần hỗ trợ khi đi lại",
  BEDRIDDEN: "Nằm một chỗ",
};

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  UNPAID: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  EXPIRED: "Hết hạn thanh toán",
  PARTIALLY_REFUNDED: "Đã hoàn một phần",
  REFUNDED: "Đã hoàn tiền",
};

/** Trang mặc định sau khi đăng nhập, theo vai trò (CLAUDE.md) */
export const HOME_BY_ROLE: Record<Role, string> = {
  CUSTOMER: "/",
  PROVIDER: "/doi-tac/lich-dat",
  ADMIN: "/admin/duyet-doi-tac",
};

export const SUPPORT_EMAIL = "hotro@guigam.vn";
export const HOTLINE = "1900 6868";
