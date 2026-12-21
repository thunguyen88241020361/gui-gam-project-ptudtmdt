import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { getCart } from "@/lib/cart";
import { getProvinces } from "@/lib/address";
import { getSettings } from "@/lib/settings";
import { formatDate, formatTime, formatVND } from "@/lib/format";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { vnpayConfigured } from "@/lib/vnpay";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { CheckoutForm } from "./CheckoutForm";

export const metadata = { title: "Thanh toán" };

export default async function CheckoutPage() {
  const user = await requireRole("CUSTOMER", "/dat-lich/thanh-toan");
  const cart = await getCart(user.id);
  if (cart.lines.length === 0) redirect("/gio-hang");
  const [settings, provinces, profile, areas] = await Promise.all([
    getSettings(),
    getProvinces(),
    prisma.user.findUnique({ where: { id: user.id }, select: { fullName: true, phone: true } }),
    prisma.providerServiceArea.findMany({ where: { providerId: cart.provider!.id }, include: { area: true } }),
  ]);

  const summary = (
    <div className="card shadow-booking lg:sticky lg:top-24">
      <h2 className="h3">Đơn của bạn</h2>
      <p className="mt-1 text-sm text-slate-600">{cart.provider!.name}</p>
      <ul className="mt-4 space-y-3">
        {cart.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-3 text-[15px]">
            <span>
              <span className="block font-medium text-slate-900">{l.service.name}</span>
              <span className="block text-[13px] text-slate-500">
                {formatDate(l.startAt)} · {formatTime(l.startAt)} · {l.quantity} {PRICING_UNIT_LABEL[l.service.pricingUnit]}
                {l.caregiver ? ` · ${l.caregiver.fullName}` : ""}
              </span>
            </span>
            <span className="shrink-0 font-medium">{formatVND(l.amounts.subtotalAmount)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1.5 border-t border-slate-200 pt-4 text-[15px]">
        <div className="flex justify-between"><dt>Tổng giá gốc</dt><dd>{formatVND(cart.summary.listAmount)}</dd></div>
        {cart.summary.saleDiscount > 0 && <div className="flex justify-between text-red-600"><dt>Giảm giá khuyến mãi</dt><dd>-{formatVND(cart.summary.saleDiscount)}</dd></div>}
        {cart.summary.voucherDiscount > 0 && <div className="flex justify-between text-red-600"><dt>Mã {cart.voucher?.code}</dt><dd>-{formatVND(cart.summary.voucherDiscount)}</dd></div>}
        <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900"><dt>Tổng thanh toán</dt><dd className="text-blue-600">{formatVND(cart.summary.total)}</dd></div>
      </dl>
      <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">Chính sách hủy</p>
        <p className="mt-1">
          Hủy trước giờ bắt đầu ≥ {settings["cancel.free_cancel_hours"]} giờ hoàn 100%, muộn hơn hoàn {settings["cancel.late_refund_percent"]}%. Đơn vị từ chối hoặc không xác nhận trong {settings["booking.provider_confirm_hours"]} giờ: hoàn 100%.
        </p>
      </div>
      <p className="mt-3 text-[13px] text-slate-500">
        Bạn có {settings["booking.payment_expire_minutes"]} phút để thanh toán sau khi bấm nút. Quá hạn, lịch sẽ được nhả cho người khác.
      </p>
    </div>
  );

  return (
    <div className="container-page py-6 pb-40 lg:py-10">
      <BookingStepper current={3} />
      <h1 className="h1 mt-6">Thanh toán</h1>
      <CheckoutForm
        provinces={provinces.map((p) => ({ code: p.code, name: p.name }))}
        servedAreas={areas.map((a) => a.area.name)}
        defaults={{ contactName: profile?.fullName ?? "", contactPhone: profile?.phone ?? "" }}
        total={formatVND(cart.summary.total)}
        vnpayReady={vnpayConfigured()}
        summary={summary}
      />
    </div>
  );
}
