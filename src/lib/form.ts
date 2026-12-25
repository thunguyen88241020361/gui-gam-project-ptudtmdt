import { z } from "zod";

// Tiện ích dùng chung cho server action của trang đối tác (08.x) và admin (07.x).

/** Kết quả trả về của server action dùng với <ActionForm> / <ConfirmAction> */
export type ActionResult = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
} | null;

/** Lỗi zod → { tênTrường: thông báo đầu tiên } */
export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s.]/g, ""))
  .refine((s) => /^0\d{9,10}$/.test(s), "Số điện thoại cần 10–11 chữ số, bắt đầu bằng 0");

/** Số điện thoại không bắt buộc */
export const optionalPhoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s.]/g, ""))
  .refine((s) => s === "" || /^0\d{9,10}$/.test(s), "Số điện thoại cần 10–11 chữ số, bắt đầu bằng 0");

/** Đường dẫn ảnh không bắt buộc: link https:// hoặc ảnh có sẵn trong public/images */
export const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, "Đường dẫn tối đa 500 ký tự")
  .refine((s) => s === "" || /^(https?:\/\/|\/images\/)\S+$/.test(s), "Đường dẫn ảnh cần bắt đầu bằng https://");

/** Ô nhập nhiều dòng → mảng (mỗi dòng hoặc mỗi dấu phẩy một mục) */
export function splitList(s: string | undefined | null, max = 20): string[] {
  return (s ?? "")
    .split(/[\n,]/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, max);
}

/** "180.000" / "180000" → 180000; rỗng → null */
export function parseMoney(s: unknown): number | null {
  const digits = String(s ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}
