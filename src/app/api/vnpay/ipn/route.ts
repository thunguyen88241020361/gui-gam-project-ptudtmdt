import { NextResponse } from "next/server";
import { verifySignature } from "@/lib/vnpay";
import { confirmPayment } from "@/lib/payment";

// IPN: máy chủ VNPay gọi về sau khi khách thanh toán. Căn cứ DUY NHẤT để ghi nhận kết quả (PROJECT_SPEC 7.7).
// Cấu hình URL này (https://<domain>/api/vnpay/ipn) trong trang quản lý merchant sandbox của VNPay.
export async function GET(req: Request) {
  const query = Object.fromEntries(new URL(req.url).searchParams.entries());
  if (!verifySignature(query)) return NextResponse.json({ RspCode: "97", Message: "Invalid signature" });
  try {
    const result = await confirmPayment({
      txnRef: query.vnp_TxnRef,
      amount: Math.round(Number(query.vnp_Amount) / 100),
      success: query.vnp_ResponseCode === "00" && query.vnp_TransactionStatus === "00",
      responseCode: query.vnp_ResponseCode,
      gatewayTxnNo: query.vnp_TransactionNo,
      bankCode: query.vnp_BankCode,
      raw: query,
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error("VNPay IPN error", e);
    return NextResponse.json({ RspCode: "99", Message: "Unknown error" });
  }
}
