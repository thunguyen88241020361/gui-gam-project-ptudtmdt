import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock, Hourglass, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { verifySignature, vnpayConfigured } from "@/lib/vnpay";
import { formatDateTime, formatTimeRange, formatVND } from "@/lib/format";
import { retryPaymentAction, simulatePaymentAction } from "@/app/actions/checkout";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Countdown } from "@/components/ui/Countdown";

export const metadata = { title: "Kết quả thanh toán" };

type SP = Record<string, string | undefined>;

/**
 * Trang 12 — Return URL của VNPay. Chỉ HIỂN THỊ kết quả, không cập nhật database
 * (kết quả thanh toán chỉ ghi nhận qua IPN, PROJECT_SPEC 7.7).
 */
export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const user = await requireRole("CUSTOMER", "/tai-khoan/lich-hen");
  await runLazyJobs();

  let orderCode = sp.don;
  let gatewaySaysSuccess: boolean | null = null;
  if (sp.vnp_TxnRef) {
    const query = Object.fromEntries(Object.entries(sp).filter(([, v]) => v !== undefined)) as Record<string, string>;
    const valid = verifySignature(query);
    const payment = await prisma.payment.findUnique({ where: { txnRef: sp.vnp_TxnRef }, include: { order: true } });
    orderCode = payment?.order.orderCode;
    gatewaySaysSuccess = valid ? sp.vnp_ResponseCode === "00" : false;
  }
  if (!orderCode) redirect("/tai-khoan/lich-hen");

  const order = await prisma.order.findFirst({
    where: { orderCode, customerId: user.id },
    include: {
      bookings: { orderBy: { bookingCode: "asc" }, include: { caregiver: { select: { fullName: true } } } },
      provider: { select: { name: true } },
      payments: { where: { type: "PAYMENT" }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!order) redirect("/tai-khoan/lich-hen");

  const lastPayment = order.payments[0];
  const paid = ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"].includes(order.paymentStatus);
  const expired = order.paymentStatus === "EXPIRED";
  // VNPay báo thành công nhưng IPN chưa tới → đang xác nhận
  const confirming = !paid && !expired && (gatewaySaysSuccess === true || (lastPayment?.status === "PENDING" && sp.vnp_TxnRef !== undefined && gatewaySaysSuccess !== false));
  const failed = !paid && !expired && !confirming;
  const canRetry = failed && order.paymentExpiresAt > new Date();
  const devMode = process.env.NODE_ENV !== "production";

  const icon = paid ? (
    <CheckCircle2 className="h-12 w-12 text-green-600" aria-hidden />
  ) : confirming ? (
    <Hourglass className="h-12 w-12 text-amber-600" aria-hidden />
  ) : expired ? (
    <Clock className="h-12 w-12 text-slate-500" aria-hidden />
  ) : (
    <XCircle className="h-12 w-12 text-red-600" aria-hidden />
  );
  const iconBg = paid ? "bg-green-100" : confirming ? "bg-amber-100" : expired ? "bg-slate-200" : "bg-red-100";
  const title = paid
    ? "Đặt lịch thành công"
    : confirming
      ? "Đang xác nhận thanh toán"
      : expired
        ? "Đơn đã hết hạn thanh toán"
        : lastPayment?.status === "PENDING"
          ? "Đơn đang chờ thanh toán"
          : "Thanh toán chưa thành công";

  return (
    <div className="container-page py-6 pb-24 lg:py-10">
      <BookingStepper current={paid ? 4 : 3} />
      <div className="mx-auto mt-8 max-w-2xl">
        <div className="text-center">
          <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${iconBg}`}>{icon}</div>
          <h1 className="h1 mt-5">{title}</h1>
          <p className="mt-2 text-slate-600">
            {paid &&
              `Cảm ơn bạn! ${order.provider.name} sẽ xác nhận và phân công nhân viên trong vòng 24 giờ. Nếu đơn vị từ chối, bạn được hoàn 100%.`}
            {confirming && "VNPay đã báo giao dịch thành công, hệ thống đang chờ xác nhận từ cổng thanh toán. Bạn tải lại trang sau ít giây nhé."}
            {expired && "Đơn đã quá thời hạn thanh toán nên lịch đã được nhả. Bạn đặt lại lịch mới nhé."}
            {failed && "Giao dịch bị hủy hoặc chưa hoàn tất. Lịch vẫn được giữ cho bạn tới hết thời hạn thanh toán."}
          </p>
          {canRetry && (
            <p className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-600">
              Hạn thanh toán còn <Countdown to={order.paymentExpiresAt.toISOString()} />
            </p>
          )}
        </div>

        <div className="card mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <p className="text-[13px] text-slate-500">Mã đơn</p>
              <p className="text-lg font-bold text-slate-900">{order.orderCode}</p>
            </div>
            <div className="text-right">
              <p className="text-[13px] text-slate-500">Tổng tiền</p>
              <p className="text-lg font-bold text-blue-600">{formatVND(order.totalAmount)}</p>
            </div>
          </div>
          <ul className="divide-y divide-slate-200">
            {order.bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold text-slate-900">{b.serviceName}</p>
                  <p className="text-sm text-slate-600">{formatTimeRange(b.startAt, b.endAt)}</p>
                  <p className="text-[13px] text-slate-500">
                    {b.bookingCode} · {b.caregiver?.fullName ?? "Đơn vị phân công nhân viên"}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </li>
            ))}
          </ul>
          <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">
            Người được chăm sóc: <b className="text-slate-900">{order.recipientName}</b> · {order.fullAddress}
          </p>
          {paid && order.paidAt && <p className="mt-1 text-[13px] text-slate-500">Thanh toán lúc {formatDateTime(order.paidAt)} qua VNPay</p>}
        </div>

        {paid && (
          <div className="card mt-4">
            <h2 className="font-semibold text-slate-900">Bước tiếp theo</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px]">
              <li>Đơn vị xác nhận lịch và phân công nhân viên (trong 24 giờ).</li>
              <li>Khi lịch được xác nhận, bạn xem được số điện thoại nhân viên trong lịch hẹn.</li>
              <li>Sau buổi chăm sóc, bạn đánh giá đơn vị và nhân viên để giúp các gia đình khác.</li>
            </ol>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          {paid || confirming ? (
            <>
              <ButtonLink href="/" variant="secondary">Về trang chủ</ButtonLink>
              <ButtonLink href={`/tai-khoan/lich-hen?don=${order.orderCode}`} variant="cta">Xem lịch hẹn của tôi</ButtonLink>
            </>
          ) : canRetry ? (
            <>
              <ButtonLink href={`/tai-khoan/lich-hen?don=${order.orderCode}`} variant="secondary">Xem lịch hẹn của tôi</ButtonLink>
              {vnpayConfigured() && (
                <form action={retryPaymentAction}>
                  <input type="hidden" name="orderCode" value={order.orderCode} />
                  <button type="submit" className={buttonClass("cta", "w-full")}>Thanh toán lại</button>
                </form>
              )}
            </>
          ) : (
            <>
              <ButtonLink href={`/tai-khoan/lich-hen?don=${order.orderCode}`} variant="secondary">Xem lịch hẹn của tôi</ButtonLink>
              <ButtonLink href="/tim-kiem" variant="cta">Đặt lịch mới</ButtonLink>
            </>
          )}
        </div>

        {devMode && order.paymentStatus === "UNPAID" && !expired && (
          <div className="mt-8 rounded-2xl border border-dashed border-amber-500 bg-amber-50 p-4 text-sm text-amber-700">
            <p className="font-semibold">Chế độ phát triển (chỉ khi chạy local)</p>
            <p className="mt-1">
              Máy chủ VNPay không gọi IPN về được localhost. Dùng nút dưới đây để giả lập IPN (đi qua cùng hàm ghi nhận thanh toán). Nút này không có trên môi trường production.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <form action={simulatePaymentAction}>
                <input type="hidden" name="orderCode" value={order.orderCode} />
                <input type="hidden" name="result" value="success" />
                <button type="submit" className={buttonClass("success")}>Giả lập thanh toán thành công</button>
              </form>
              <form action={simulatePaymentAction}>
                <input type="hidden" name="orderCode" value={order.orderCode} />
                <input type="hidden" name="result" value="fail" />
                <button type="submit" className={buttonClass("danger")}>Giả lập thất bại</button>
              </form>
            </div>
          </div>
        )}
        <p className="mt-6 text-center text-sm text-slate-500">
          Cần hỗ trợ? Xem <Link href="/hoi-dap" className="text-blue-600 hover:underline">câu hỏi thường gặp</Link>.
        </p>
      </div>
    </div>
  );
}
