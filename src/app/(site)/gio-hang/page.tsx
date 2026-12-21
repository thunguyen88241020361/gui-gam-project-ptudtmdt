import Link from "next/link";
import { CalendarClock, Pencil, ShoppingCart, Trash2, UserRound } from "lucide-react";
import { requireRole } from "@/lib/session";
import { getCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { activeServiceWhere } from "@/lib/search";
import { isOnSale } from "@/lib/pricing";
import { formatDate, formatTime, formatVND } from "@/lib/format";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { removeCartItemAction } from "@/app/actions/cart";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { ImageBox } from "@/components/ui/ImageBox";
import { ServiceCard } from "@/components/provider/ServiceCard";
import { providerHref } from "@/components/provider/ProviderCard";
import { QuantityForm, VoucherForm } from "./CartForms";

export const metadata = { title: "Giỏ hàng" };

export default async function CartPage() {
  const user = await requireRole("CUSTOMER", "/gio-hang");
  const cart = await getCart(user.id);

  if (cart.lines.length === 0) {
    return (
      <div className="container-page py-6 lg:py-10">
        <BookingStepper current={2} />
        <h1 className="h1 mt-6">Giỏ hàng</h1>
        <div className="mt-6">
          <EmptyState
            icon={ShoppingCart}
            title="Giỏ hàng đang trống"
            description="Bạn chưa thêm lịch chăm sóc nào. Tìm đơn vị phù hợp và chọn giờ để bắt đầu nhé."
            action={<ButtonLink href="/tim-kiem">Tìm dịch vụ chăm sóc</ButtonLink>}
          />
        </div>
      </div>
    );
  }

  const provider = cart.provider!;
  const inCart = new Set(cart.lines.map((l) => l.serviceId));
  // Gợi ý: gói khác của cùng đơn vị, ưu tiên đang giảm giá rồi tới bán chạy
  const now = new Date();
  const suggestions = (
    await prisma.service.findMany({
      where: { ...activeServiceWhere, providerId: provider.id, id: { notIn: [...inCart] } },
      orderBy: { soldCount: "desc" },
      select: {
        id: true, name: true, imageUrl: true, pricingUnit: true, price: true, salePrice: true, saleStartsAt: true, saleEndsAt: true,
        isFlashSale: true, soldCount: true, provider: { select: { id: true, slug: true, name: true } },
      },
    })
  )
    .sort((a, b) => Number(isOnSale(b, now)) - Number(isOnSale(a, now)))
    .slice(0, 4);
  const hasProblem = cart.lines.some((l) => l.problem);

  return (
    <div className="container-page py-6 pb-40 lg:py-10">
      <BookingStepper current={2} />
      <h1 className="h1 mt-6">Giỏ hàng</h1>
      <p className="mt-1 text-slate-600">
        Các lịch của{" "}
        <Link href={providerHref(provider)} className="font-semibold text-blue-600 hover:underline">
          {provider.name}
        </Link>
        . Mỗi giỏ gồm gói của một đơn vị.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section aria-label="Các lịch trong giỏ" className="space-y-4">
          {cart.lines.map((l) => (
            <article key={l.id} className={`card ${l.problem ? "border-red-300" : ""}`}>
              <div className="flex gap-4">
                <ImageBox src={l.service.imageUrl} alt="" className="hidden h-24 w-24 shrink-0 rounded-xl sm:flex" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="title">{l.service.name}</h2>
                    <form action={removeCartItemAction}>
                      <input type="hidden" name="id" value={l.id} />
                      <button type="submit" aria-label={`Xóa ${l.service.name} khỏi giỏ`} className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-5 w-5" aria-hidden />
                      </button>
                    </form>
                  </div>
                  <ul className="mt-1 space-y-1 text-[15px] text-slate-600">
                    <li className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-blue-600" aria-hidden />
                      {formatDate(l.startAt)} · {formatTime(l.startAt)} – {l.service.pricingUnit === "MONTH" ? formatDate(l.endAt) : formatTime(l.endAt)}
                    </li>
                    <li className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-blue-600" aria-hidden />
                      {l.caregiver?.fullName ?? "Đơn vị phân công nhân viên"}
                    </li>
                  </ul>
                  {l.problem && <p className="mt-2 text-sm text-red-600">{l.problem}</p>}
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <QuantityForm id={l.id} quantity={l.quantity} unit={l.service.pricingUnit} min={l.service.minQuantity} max={l.service.maxQuantity} />
                      <Link href={`/dat-lich?sua=${l.id}`} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-blue-600 hover:bg-blue-50">
                        <Pencil className="h-4 w-4" aria-hidden /> Đổi ngày giờ, nhân viên
                      </Link>
                    </div>
                    <div className="text-right">
                      {l.onSale && <p className="text-sm text-slate-400 line-through">{formatVND(l.amounts.listAmount)}</p>}
                      <p className="text-lg font-bold text-blue-600">{formatVND(l.amounts.subtotalAmount)}</p>
                      <p className="text-[13px] text-slate-500">
                        {formatVND(l.amounts.unitPrice)}/{PRICING_UNIT_LABEL[l.service.pricingUnit]}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
          <Link href={`/dat-lich?don-vi=${provider.id}`} className={buttonClass("secondary", "w-full")}>
            Thêm lịch khác của {provider.name.split(" - ")[0]}
          </Link>

          {suggestions.length > 0 && (
            <div className="pt-4">
              <h2 className="h3">Có thể bạn cần thêm</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {suggestions.map((s) => (
                  <ServiceCard key={s.id} s={s} />
                ))}
              </div>
            </div>
          )}
        </section>

        <aside>
          <div className="card shadow-booking lg:sticky lg:top-24">
            <h2 className="h3">Mã giảm giá</h2>
            <VoucherForm applied={cart.voucher} storedCode={cart.voucherCode} storedError={cart.voucherError} />
            <hr className="my-4 border-slate-200" />
            <dl className="space-y-1.5 text-[15px]">
              <div className="flex justify-between">
                <dt>Tổng giá gốc ({cart.lines.length} lịch)</dt>
                <dd>{formatVND(cart.summary.listAmount)}</dd>
              </div>
              {cart.summary.saleDiscount > 0 && (
                <div className="flex justify-between text-red-600">
                  <dt>Giảm giá khuyến mãi</dt>
                  <dd>-{formatVND(cart.summary.saleDiscount)}</dd>
                </div>
              )}
              {cart.summary.voucherDiscount > 0 && (
                <div className="flex justify-between text-red-600">
                  <dt>Mã {cart.voucher?.code}</dt>
                  <dd>-{formatVND(cart.summary.voucherDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                <dt>Tổng thanh toán</dt>
                <dd className="text-blue-600">{formatVND(cart.summary.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[13px] text-slate-500">Không thu phí dịch vụ. Hủy trước giờ bắt đầu ≥ 24 giờ hoàn 100%, muộn hơn hoàn 50%.</p>
            <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-white p-3 lg:static lg:mt-5 lg:border-0 lg:p-0">
              <div className="mb-2 flex justify-between font-bold text-slate-900 lg:hidden">
                <span>Tổng</span>
                <span className="text-blue-600">{formatVND(cart.summary.total)}</span>
              </div>
              {hasProblem ? (
                <span className={buttonClass("cta", "w-full")} aria-disabled="true">
                  Tiến hành thanh toán
                </span>
              ) : (
                <Link href="/dat-lich/thanh-toan" className={buttonClass("cta", "w-full")}>
                  Tiến hành thanh toán
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
