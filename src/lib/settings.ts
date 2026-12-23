import { cache } from "react";
import { prisma } from "./prisma";

// Tham số hệ thống (PROJECT_SPEC mục 6). Code đọc từ bảng system_settings;
// giá trị dưới đây chỉ là dự phòng khi bảng chưa có dòng tương ứng.
export const DEFAULT_SETTINGS = {
  "booking.payment_expire_minutes": 15,
  "booking.min_lead_hours": 12,
  "booking.max_advance_days": 90,
  "booking.buffer_minutes": 30,
  "booking.provider_confirm_hours": 24,
  "cancel.free_cancel_hours": 24,
  "cancel.late_refund_percent": 50,
  "cart.max_items": 10,
  "compare.max_items": 3,
  "review.allow_days_after_completed": 30,
  "order.code_prefix": "GG",
  "payout.cycle": "WEEKLY",
  "payout.weekday": 1,
};

export type Settings = typeof DEFAULT_SETTINGS;

export const SETTING_DESCRIPTIONS: Record<keyof Settings, string> = {
  "booking.payment_expire_minutes": "Đơn chưa thanh toán sau bao lâu (phút) thì hết hạn, nhả lịch nhân viên",
  "booking.min_lead_hours": "Lịch phải bắt đầu sau thời điểm đặt ít nhất bao nhiêu giờ",
  "booking.max_advance_days": "Đặt trước tối đa bao nhiêu ngày",
  "booking.buffer_minutes": "Khoảng nghỉ/di chuyển bắt buộc giữa 2 lịch của 1 nhân viên (phút)",
  "booking.provider_confirm_hours": "Đơn vị phải xác nhận trong bao lâu (giờ), quá hạn thì lịch tự chuyển REJECTED",
  "cancel.free_cancel_hours": "Hủy trước giờ bắt đầu ≥ bao nhiêu giờ thì hoàn 100%",
  "cancel.late_refund_percent": "Hủy muộn hơn mức trên thì hoàn bao nhiêu %",
  "cart.max_items": "Số dòng tối đa trong giỏ",
  "compare.max_items": "Số đơn vị so sánh tối đa",
  "review.allow_days_after_completed": "Được đánh giá trong bao nhiêu ngày sau khi hoàn thành",
  "order.code_prefix": "Tiền tố mã đơn",
  "payout.cycle": "Chu kỳ đối soát: WEEKLY | MONTHLY",
  "payout.weekday": "Ngày đối soát trong tuần (1 = Thứ Hai)",
};

/** Đọc toàn bộ cấu hình (cache trong 1 request). */
export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await prisma.systemSetting.findMany();
  const result = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const row of rows) {
    if (row.key in result) result[row.key] = row.value;
  }
  return result as Settings;
});
