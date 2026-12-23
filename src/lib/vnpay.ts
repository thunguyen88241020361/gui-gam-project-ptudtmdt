import crypto from "node:crypto";
import { vnParts } from "./format";

// Cổng thanh toán VNPay sandbox (PROJECT_SPEC 7.7). Khóa đọc từ biến môi trường.

export function vnpayConfigured() {
  return !!process.env.VNP_TMN_CODE && !!process.env.VNP_HASH_SECRET;
}

function vnDateString(date: Date) {
  const p = vnParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}${pad(p.month)}${pad(p.day)}${pad(p.hour)}${pad(p.minute)}${pad(date.getUTCSeconds())}`;
}

/** Chuỗi ký theo đúng cách của VNPay: sắp xếp khóa, mã hóa URL, khoảng trắng thành "+" */
function buildSignData(params: Record<string, string>) {
  return Object.keys(params)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k]).replace(/%20/g, "+")}`)
    .join("&");
}

function hmac(data: string) {
  return crypto.createHmac("sha512", process.env.VNP_HASH_SECRET ?? "").update(Buffer.from(data, "utf-8")).digest("hex");
}

export function buildPaymentUrl(params: {
  txnRef: string;
  amount: number; // VND
  orderInfo: string;
  ipAddr: string;
  returnUrl: string;
  expiresAt: Date;
  createdAt?: Date;
}) {
  const vnp: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: process.env.VNP_TMN_CODE ?? "",
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: params.txnRef,
    vnp_OrderInfo: params.orderInfo,
    vnp_OrderType: "other",
    vnp_Amount: String(params.amount * 100),
    vnp_ReturnUrl: params.returnUrl,
    vnp_IpAddr: params.ipAddr,
    vnp_CreateDate: vnDateString(params.createdAt ?? new Date()),
    vnp_ExpireDate: vnDateString(params.expiresAt),
  };
  const signData = buildSignData(vnp);
  const base = process.env.VNP_URL ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  return `${base}?${signData}&vnp_SecureHash=${hmac(signData)}`;
}

/** Kiểm tra chữ ký dữ liệu VNPay gửi về (IPN hoặc Return URL) */
export function verifySignature(query: Record<string, string>): boolean {
  const secureHash = query.vnp_SecureHash;
  if (!secureHash) return false;
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(query)) {
    if (k.startsWith("vnp_") && k !== "vnp_SecureHash" && k !== "vnp_SecureHashType") params[k] = v;
  }
  const expected = hmac(buildSignData(params));
  return expected.toLowerCase() === secureHash.toLowerCase();
}

export function newTxnRef(orderCode: string) {
  return `${orderCode.replace(/-/g, "")}${Date.now().toString(36).toUpperCase()}`.slice(0, 50);
}
