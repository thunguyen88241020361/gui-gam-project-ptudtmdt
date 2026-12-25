import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, HandCoins } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { expectedRefund } from "@/lib/refund";
import { computeCancelRefund } from "@/lib/pricing";
import { BOOKING_STATUS_META, isBookingStatus } from "@/lib/booking-status";
import { formatDateTime, formatPhone, formatTimeRange, formatVND } from "@/lib/format";
import { GENDER_LABEL, MOBILITY_LABEL, PAYMENT_STATUS_LABEL, PRICING_UNIT_LABEL } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { PAYMENT_STATUS_TONE, Pill } from "@/components/ui/Pill";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";
import { ConfirmAction } from "@/components/form/ActionForm";
import { adminCancelBookingAction, recordRefundAction } from "@/app/actions/admin";

export const metadata = { title: "Chi tiết đơn" };

const statusLabel = (s: string | null) => (s && isBookingStatus(s) ? BOOKING_STATUS_META[s].label : s ?? "—");

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("ADMIN", "/admin/don-hang");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await runLazyJobs();
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: { select: { fullName: true, email: true, phone: true } },
      provider: { select: { name: true, phone: true } },
      bookings: {
        orderBy: { bookingCode: "asc" },
        include: {
          caregiver: { select: { fullName: true } },
          statusHistory: { orderBy: { createdAt: "asc" }, include: { user: { select: { fullName: true, role: true } } } },
        },
      },
      payments: { orderBy: { createdAt: "asc" }, include: { booking: { select: { bookingCode: true } } } },
    },
  });
  if (!order) notFound();
  const now = new Date();

  return (
    <div className="max-w-5xl">
      <Link href="/admin/don-hang" className="text-sm font-medium text-blue-600 hover:underline">
        ← Đơn và lịch đặt
      </Link>
      <div className="mt-2">
        <PageHeader
          title={`Đơn ${order.orderCode}`}
          description={`Tạo lúc ${formatDateTime(order.createdAt)}${order.paidAt ? ` · thanh toán lúc ${formatDateTime(order.paidAt)}` : ""}`}
          actions={<Pill tone={PAYMENT_STATUS_TONE[order.paymentStatus] ?? "slate"}>{PAYMENT_STATUS_LABEL[order.paymentStatus]}</Pill>}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card md:col-span-2">
          <h2 className="title">Khách hàng và người được chăm sóc</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
            <Item label="Khách hàng" value={`${order.customer.fullName} · ${order.customer.email}`} />
            <Item label="Người liên hệ" value={`${order.contactName} · ${formatPhone(order.contactPhone)}`} />
            <Item
              label="Người được chăm sóc"
              value={[order.recipientName, order.recipientBirthYear, order.recipientGender && GENDER_LABEL[order.recipientGender]].filter(Boolean).join(" · ")}
            />
            <Item label="Đi lại" value={order.recipientMobilityLevel ? MOBILITY_LABEL[order.recipientMobilityLevel] : "—"} />
            <Item label="Địa chỉ" value={order.fullAddress} wide />
            {order.recipientMedicalNotes && <Item label="Ghi chú sức khỏe" value={order.recipientMedicalNotes} wide />}
            {order.customerNote && <Item label="Ghi chú" value={order.customerNote} wide />}
            <Item label="Đơn vị" value={`${order.provider.name} · ${formatPhone(order.provider.phone)}`} wide />
          </dl>
        </section>
        <section className="card">
          <h2 className="title">Tiền</h2>
          <dl className="mt-3 space-y-1.5 text-[15px]">
            <Row label="Giá gốc" value={formatVND(order.listAmount)} />
            <Row label="Khuyến mãi của đơn vị" value={`−${formatVND(order.saleDiscountAmount)}`} />
            <Row label={`Mã giảm giá${order.voucherCode ? ` ${order.voucherCode}` : ""}`} value={`−${formatVND(order.voucherDiscountAmount)}`} />
            <Row label="Khách trả" value={<b className="text-blue-600">{formatVND(order.totalAmount)}</b>} />
            <Row label="Đã hoàn" value={formatVND(order.refundedAmount)} />
          </dl>
          <p className="mt-3 text-[13px] text-slate-500">
            Chính sách lúc đặt: hủy trước {order.freeCancelHours} giờ hoàn 100%, muộn hơn hoàn {order.lateCancelRefundPercent}%.
          </p>
        </section>
      </div>

      <h2 className="h3 mt-8">Lịch đặt</h2>
      <ul className="mt-3 space-y-4">
        {order.bookings.map((b) => {
          const exp = expectedRefund(b, order);
          const remaining = b.totalAmount - b.refundAmount;
          const canCancel = b.status === "PENDING" || b.status === "CONFIRMED";
          const suggested = canCancel ? computeCancelRefund(b, order, now).amount : 0;
          const needsRefund = (b.status === "CANCELLED" || b.status === "REJECTED") && !!order.paidAt && remaining > 0;
          return (
            <li key={b.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] text-slate-500">Mã lịch {b.bookingCode}</p>
                  <h3 className="title">{b.serviceName}</h3>
                  <p className="mt-1 text-[15px] text-slate-600">
                    {formatTimeRange(b.startAt, b.endAt)} · {b.quantity} {PRICING_UNIT_LABEL[b.pricingUnit]} · Nhân viên: {b.caregiver?.fullName ?? "chưa phân công"}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
                <Item label="Khách trả" value={formatVND(b.totalAmount)} />
                <Item label="Hoa hồng sàn" value={formatVND(b.commissionAmount)} />
                <Item label="Đơn vị nhận" value={formatVND(b.providerPayoutAmount)} />
                <Item
                  label="Đã hoàn"
                  value={
                    <>
                      {formatVND(b.refundAmount)}
                      {needsRefund && exp != null && exp > b.refundAmount && <span className="text-orange-700"> · cần hoàn {formatVND(exp - b.refundAmount)}</span>}
                    </>
                  }
                />
              </dl>
              {(b.cancelReason || b.rejectReason) && (
                <p className="mt-2 text-sm text-slate-600">
                  <b className="font-medium">{b.cancelReason ? "Lý do hủy" : "Lý do từ chối"}:</b> {b.cancelReason ?? b.rejectReason}
                </p>
              )}
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-semibold text-blue-600">Lịch sử trạng thái ({b.statusHistory.length})</summary>
                <ol className="mt-2 space-y-1 border-l-2 border-slate-200 pl-4">
                  {b.statusHistory.map((h) => (
                    <li key={h.id} className="text-slate-600">
                      <span className="text-slate-500">{formatDateTime(h.createdAt)}</span> · {statusLabel(h.fromStatus)} → <b>{statusLabel(h.toStatus)}</b> ·{" "}
                      {h.user ? h.user.fullName : "Hệ thống"}
                      {h.note && <span className="text-slate-500"> · {h.note}</span>}
                    </li>
                  ))}
                </ol>
              </details>
              {(canCancel || needsRefund) && (
                <div className="mt-4 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                  {canCancel && (
                    <ConfirmAction
                      action={adminCancelBookingAction}
                      hidden={{ bookingId: b.id }}
                      label="Hủy lịch (tranh chấp)"
                      icon={<Ban className="h-5 w-5" aria-hidden />}
                      variant="danger"
                      title={`Hủy lịch ${b.bookingCode}?`}
                      description={
                        <p>
                          Theo chính sách, hủy lúc này khách được hoàn {formatVND(suggested)}. Bạn có thể nhập số khác khi có tranh chấp (tối đa {formatVND(b.totalAmount)}).
                          Số tiền hoàn được ghi nhận ngay.
                        </p>
                      }
                      fields={[
                        { name: "refundAmount", label: "Số tiền hoàn (đồng)", required: true, defaultValue: suggested },
                        { name: "reason", label: "Lý do hủy", as: "textarea", required: true },
                      ]}
                      confirmLabel="Hủy lịch đặt"
                      confirmVariant="dangerSolid"
                    />
                  )}
                  {needsRefund && (
                    <ConfirmAction
                      action={recordRefundAction}
                      hidden={{ bookingId: b.id }}
                      label="Ghi nhận hoàn tiền"
                      icon={<HandCoins className="h-5 w-5" aria-hidden />}
                      variant="primary"
                      title={`Hoàn tiền lịch ${b.bookingCode}`}
                      description={
                        <p>
                          Ghi nhận sau khi đã chuyển tiền cho khách. Còn có thể hoàn tối đa {formatVND(remaining)}.
                        </p>
                      }
                      fields={[
                        {
                          name: "amount",
                          label: "Số tiền đã hoàn (đồng)",
                          required: true,
                          defaultValue: exp != null ? Math.max(0, Math.min(exp - b.refundAmount, remaining)) : "",
                        },
                        { name: "note", label: "Ghi chú (mã giao dịch hoàn)", placeholder: "Ví dụ: FT26357..." },
                      ]}
                      confirmLabel="Ghi nhận"
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="h3 mt-8">Giao dịch</h2>
      {order.payments.length === 0 ? (
        <p className="mt-3 text-slate-500">Chưa có giao dịch.</p>
      ) : (
        <div className="relative mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[13px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Loại</th>
                <th className="px-4 py-3">Mã giao dịch</th>
                <th className="px-4 py-3">Cổng</th>
                <th className="px-4 py-3 text-right">Số tiền</th>
                <th className="px-4 py-3">Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {order.payments.map((p) => (
                <tr key={p.id} className="border-b border-slate-200 last:border-0">
                  <td className="px-4 py-3">{formatDateTime(p.paidAt ?? p.createdAt)}</td>
                  <td className="px-4 py-3">
                    {p.type === "REFUND" ? `Hoàn tiền${p.booking ? ` · ${p.booking.bookingCode}` : ""}` : "Thanh toán"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {p.txnRef}
                    {p.gatewayTxnNo && <div className="text-slate-500">VNPay {p.gatewayTxnNo}</div>}
                  </td>
                  <td className="px-4 py-3">{p.gateway === "VNPAY" ? `VNPay${p.bankCode ? ` · ${p.bankCode}` : ""}` : "Thủ công"}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${p.type === "REFUND" ? "text-red-600" : "text-slate-900"}`}>
                    {p.type === "REFUND" ? "−" : ""}
                    {formatVND(p.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={p.status === "SUCCEEDED" ? "green" : p.status === "FAILED" ? "red" : "amber"}>
                      {p.status === "SUCCEEDED" ? "Thành công" : p.status === "FAILED" ? `Thất bại${p.responseCode ? ` (${p.responseCode})` : ""}` : "Đang chờ"}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Item({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-[13px] text-slate-500">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-600">{label}</dt>
      <dd className="text-right text-slate-900">{value}</dd>
    </div>
  );
}
