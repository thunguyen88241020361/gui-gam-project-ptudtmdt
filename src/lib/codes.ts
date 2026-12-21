import { vnParts } from "./format";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Mã đơn dạng GG261217-A7K2 (tiền tố + YYMMDD theo giờ VN + 4 ký tự ngẫu nhiên) */
export function newOrderCode(prefix = "GG", now = new Date()) {
  const p = vnParts(now);
  const date = `${String(p.year).slice(2)}${String(p.month).padStart(2, "0")}${String(p.day).padStart(2, "0")}`;
  let rand = "";
  for (let i = 0; i < 4; i++) rand += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return `${prefix}${date}-${rand}`;
}

/** Chuỗi không dấu dùng trên URL */
export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
