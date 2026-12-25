// Định dạng hiển thị theo DESIGN.md ("Giọng văn & định dạng").
// Thời gian lưu UTC, hiển thị theo giờ Việt Nam (UTC+7, không có giờ mùa hè).

export const VN_OFFSET_MINUTES = 7 * 60;
const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const WEEKDAY_LONG = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** 180000 → "180.000đ" */
export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN").replace(/,/g, ".")}đ`;
}

/** 13200000 → "13,2 triệu" (dùng cho số lớn trên thẻ thống kê) */
export function formatMillion(amount: number): string {
  if (amount < 1_000_000) return formatVND(amount);
  return `${(amount / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu`;
}

/** Tách ngày giờ theo giờ Việt Nam */
export function vnParts(date: Date) {
  const d = new Date(date.getTime() + VN_OFFSET_MINUTES * 60_000);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" theo giờ Việt Nam (dùng cho input type=date) */
export function toVnDateInput(date: Date): string {
  const p = vnParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** "HH:mm" theo giờ Việt Nam */
export function formatTime(date: Date): string {
  const p = vnParts(date);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** "T2, 21/12/2026" */
export function formatDate(date: Date, long = false): string {
  const p = vnParts(date);
  const wd = long ? WEEKDAY_LONG[p.weekday] : WEEKDAY_SHORT[p.weekday];
  return `${wd}, ${pad(p.day)}/${pad(p.month)}/${p.year}`;
}

/** "21/12/2026" */
export function formatDateShort(date: Date): string {
  const p = vnParts(date);
  return `${pad(p.day)}/${pad(p.month)}/${p.year}`;
}

/** "T2, 21/12/2026 · 08:00 – 12:00" */
export function formatTimeRange(start: Date, end: Date): string {
  const sameDay = toVnDateInput(start) === toVnDateInput(end);
  if (sameDay) return `${formatDate(start)} · ${formatTime(start)} – ${formatTime(end)}`;
  return `${formatDate(start)} ${formatTime(start)} – ${formatDate(end)} ${formatTime(end)}`;
}

/** "21/12/2026 08:00" */
export function formatDateTime(date: Date): string {
  return `${formatDateShort(date)} ${formatTime(date)}`;
}

/** Tạo Date (UTC) từ ngày "YYYY-MM-DD" và giờ "HH:mm" theo giờ Việt Nam */
export function fromVnLocal(dateStr: string, timeStr = "00:00"): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - VN_OFFSET_MINUTES * 60_000);
}

/** "0901234567" → "0901 234 567" */
export function formatPhone(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  if (digits.length === 11) return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
  return phone;
}

/** Bỏ dấu tiếng Việt, chữ thường (dùng cho tìm kiếm) */
export function removeDiacritics(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/** Rating Decimal/number → "4,9" */
export function formatRating(value: unknown): string {
  return Number(value ?? 0).toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** "YYYY-MM-DDTHH:mm" theo giờ Việt Nam (dùng cho input type=datetime-local) */
export function toVnDateTimeInput(date: Date | null | undefined): string {
  if (!date) return "";
  return `${toVnDateInput(date)}T${formatTime(date)}`;
}
