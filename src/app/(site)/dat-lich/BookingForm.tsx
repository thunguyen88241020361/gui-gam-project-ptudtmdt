"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Check, Loader2, Minus, Plus, ShoppingCart, Star, UsersRound } from "lucide-react";
import { addToCartAction, getSlotsAction } from "@/app/actions/cart";
import type { Slot } from "@/lib/availability";
import { computeEndAt, computeLine, discountPercent, isOnSale, quantityRange } from "@/lib/pricing";
import { formatDate, formatTime, formatVND, fromVnLocal } from "@/lib/format";
import { GENDER_LABEL, PRICING_UNIT_LABEL } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { FormMessage, Input } from "@/components/ui/Field";
import { ImageBox } from "@/components/ui/ImageBox";
import { Modal } from "@/components/ui/Modal";

type ServiceOpt = {
  id: string;
  name: string;
  categoryName: string;
  pricingUnit: string;
  price: number;
  salePrice: number | null;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  durationMinutes: number | null;
  minQuantity: number;
  maxQuantity: number | null;
  includedFeatures: string[];
};

type CaregiverOpt = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  gender: string;
  yearsExperience: number;
  ratingAvg: number;
  ratingCount: number;
  serviceIds: string[];
};

export type BookingFormProps = {
  isLoggedIn: boolean;
  cartItemId?: string;
  provider: { id: string; name: string; cancellationPolicy: string | null };
  services: ServiceOpt[];
  caregivers: CaregiverOpt[];
  minDate: string;
  maxDate: string;
  minLeadHours: number;
  defaults: { serviceId?: string; caregiverId?: string | null; quantity?: number; date?: string; time?: string };
};

const toPriceable = (s: ServiceOpt) => ({
  price: s.price,
  salePrice: s.salePrice,
  saleStartsAt: s.saleStartsAt ? new Date(s.saleStartsAt) : null,
  saleEndsAt: s.saleEndsAt ? new Date(s.saleEndsAt) : null,
});

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-bold text-slate-900">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{n}</span>
      {children}
    </h2>
  );
}

/** Trang 05: chọn gói, số lượng, nhân viên, ngày giờ → "Thêm vào giỏ" / "Đặt ngay" */
export function BookingForm(props: BookingFormProps) {
  const { services, caregivers, defaults } = props;
  const router = useRouter();
  const [serviceId, setServiceId] = useState(defaults.serviceId ?? services[0].id);
  const service = services.find((s) => s.id === serviceId) ?? services[0];
  const range = quantityRange(service);
  const [quantity, setQuantity] = useState(defaults.quantity ?? service.minQuantity);
  const [caregiverId, setCaregiverId] = useState<string | null>(defaults.caregiverId ?? null);
  const [date, setDate] = useState(defaults.date ?? props.minDate);
  const [time, setTime] = useState<string | null>(defaults.time ?? null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<{ provider: string; mode: "cart" | "now" } | null>(null);
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  useEffect(() => setAdded(false), [service.id, caregiverId, date, time, quantity]);

  const eligible = useMemo(() => caregivers.filter((c) => c.serviceIds.includes(service.id)), [caregivers, service.id]);

  // Đổi gói → đưa số lượng về khoảng hợp lệ, bỏ chọn nhân viên không làm được gói này
  const chooseService = (id: string) => {
    const s = services.find((x) => x.id === id)!;
    setServiceId(id);
    setQuantity((q) => Math.min(quantityRange(s).max, Math.max(quantityRange(s).min, q)));
    if (caregiverId && !caregivers.find((c) => c.id === caregiverId)?.serviceIds.includes(id)) setCaregiverId(null);
  };

  // Lấy khung giờ trống mỗi khi đổi gói / nhân viên / ngày / số lượng
  useEffect(() => {
    let cancelled = false;
    setLoadingSlots(true);
    getSlotsAction({ serviceId: service.id, caregiverId, date, quantity, cartItemId: props.cartItemId })
      .then((res) => {
        if (cancelled) return;
        setSlots(res);
        setTime((t) => (t && res.some((s) => s.time === t && s.available) ? t : null));
      })
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [service.id, caregiverId, date, quantity, props.cartItemId]);

  const priceable = toPriceable(service);
  const line = computeLine(priceable, quantity);
  const sale = isOnSale(priceable);
  const start = time ? fromVnLocal(date, time) : null;
  const end = start ? computeEndAt(start, service.pricingUnit, quantity, service.durationMinutes) : null;
  const caregiver = caregivers.find((c) => c.id === caregiverId) ?? null;
  const unit = PRICING_UNIT_LABEL[service.pricingUnit];

  const submit = (mode: "cart" | "now", replaceCart = false) => {
    setError(null);
    if (!time) {
      setError("Bạn vui lòng chọn giờ bắt đầu.");
      return;
    }
    startTransition(async () => {
      const res = await addToCartAction({
        serviceId: service.id,
        caregiverId,
        date,
        time,
        quantity,
        mode,
        replaceCart,
        cartItemId: props.cartItemId,
      });
      if (res.ok) {
        if (mode === "now" || props.cartItemId) router.push(res.redirectTo);
        else {
          router.refresh();
          setError(null);
          setAdded(true);
        }
      } else if ("needLogin" in res) {
        const back = `/dat-lich?goi=${service.id}`;
        router.push(`/dang-nhap?callbackUrl=${encodeURIComponent(back)}`);
      } else if ("conflictProvider" in res) {
        setConflict({ provider: res.conflictProvider, mode });
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {/* 1. Gói dịch vụ */}
        <section className="card">
          <StepTitle n={1}>Chọn gói dịch vụ</StepTitle>
          <div className="mt-4 grid gap-3" role="radiogroup" aria-label="Gói dịch vụ">
            {services.map((s) => {
              const p = toPriceable(s);
              const selected = s.id === service.id;
              const price = isOnSale(p) ? s.salePrice! : s.price;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseService(s.id)}
                  className={`flex items-start justify-between gap-4 rounded-2xl p-4 text-left ${
                    selected ? "border-2 border-blue-600 bg-blue-50" : "border border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="text-[13px] text-slate-500">{s.categoryName}</span>
                    <span className="mt-0.5 block font-semibold text-slate-900">{s.name}</span>
                    {s.includedFeatures.length > 0 && (
                      <span className="mt-1 block text-[13px] text-slate-600">{s.includedFeatures.slice(0, 3).join(" · ")}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-bold text-blue-600">
                      {formatVND(price)}
                      <span className="text-sm font-medium text-slate-500">/{PRICING_UNIT_LABEL[s.pricingUnit]}</span>
                    </span>
                    {isOnSale(p) && (
                      <span className="mt-0.5 flex items-center justify-end gap-1.5 text-[13px]">
                        <span className="text-slate-400 line-through">{formatVND(s.price)}</span>
                        <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white">-{discountPercent(p)}%</span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Số lượng */}
        <section className="card">
          <StepTitle n={2}>Số lượng</StepTitle>
          {range.min === range.max ? (
            <p className="mt-3 text-slate-600">
              Gói tính theo {unit}: 1 {unit} kéo dài {service.durationMinutes} phút.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-[10px] border border-slate-300">
                <button type="button" onClick={() => setQuantity((q) => Math.max(range.min, q - 1))} disabled={quantity <= range.min} aria-label="Giảm" className="flex h-11 w-11 items-center justify-center disabled:opacity-40">
                  <Minus className="h-5 w-5" aria-hidden />
                </button>
                <span className="w-14 text-center text-lg font-semibold text-slate-900" aria-live="polite">
                  {quantity}
                </span>
                <button type="button" onClick={() => setQuantity((q) => Math.min(range.max, q + 1))} disabled={quantity >= range.max} aria-label="Tăng" className="flex h-11 w-11 items-center justify-center disabled:opacity-40">
                  <Plus className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <span className="text-slate-600">
                {unit} (từ {range.min} đến {range.max} {unit})
              </span>
            </div>
          )}
        </section>

        {/* 3. Nhân viên */}
        <section className="card">
          <StepTitle n={3}>Chọn nhân viên</StepTitle>
          <p className="mt-1 text-sm text-slate-600">Chọn người bạn muốn, hoặc để đơn vị phân công người phù hợp.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Nhân viên">
            <button
              type="button"
              role="radio"
              aria-checked={caregiverId === null}
              onClick={() => setCaregiverId(null)}
              className={`flex items-center gap-3 rounded-2xl p-3 text-left ${caregiverId === null ? "border-2 border-blue-600 bg-blue-50" : "border border-slate-200 hover:border-blue-300"}`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100">
                <UsersRound className="h-6 w-6 text-blue-600" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold text-slate-900">Để đơn vị phân công</span>
                <span className="text-[13px] text-slate-500">Đơn vị chọn nhân viên phù hợp trước khi xác nhận</span>
              </span>
            </button>
            {eligible.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={caregiverId === c.id}
                onClick={() => setCaregiverId(c.id)}
                className={`flex items-center gap-3 rounded-2xl p-3 text-left ${caregiverId === c.id ? "border-2 border-blue-600 bg-blue-50" : "border border-slate-200 hover:border-blue-300"}`}
              >
                <ImageBox src={c.avatarUrl} alt="" kind="avatar" className="h-12 w-12 shrink-0 rounded-full" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-900">{c.fullName}</span>
                  <span className="text-[13px] text-slate-500">
                    {GENDER_LABEL[c.gender]} · {c.yearsExperience} năm KN ·{" "}
                    <Star className="inline h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden />{" "}
                    {c.ratingCount ? c.ratingAvg.toLocaleString("vi-VN", { minimumFractionDigits: 1 }) : "Mới"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Ngày giờ */}
        <section className="card">
          <StepTitle n={4}>Chọn ngày và giờ bắt đầu</StepTitle>
          <div className="mt-4 max-w-xs">
            <label htmlFor="booking-date" className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày bắt đầu<span className="ml-0.5 text-red-600">*</span>
            </label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-600" aria-hidden />
              <Input id="booking-date" type="date" value={date} min={props.minDate} max={props.maxDate} onChange={(e) => e.target.value && setDate(e.target.value)} className="pl-11" />
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-slate-700">
              Giờ bắt đầu<span className="ml-0.5 text-red-600">*</span>{" "}
              <span className="font-normal text-slate-500">(chỉ hiện khung còn trống{caregiver ? ` của ${caregiver.fullName}` : ""})</span>
            </p>
            {loadingSlots && !slots ? (
              <p className="flex items-center gap-2 text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Đang tải khung giờ…
              </p>
            ) : slots && slots.some((s) => s.available) ? (
              <div className={`grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8 ${loadingSlots ? "opacity-60" : ""}`} role="radiogroup" aria-label="Giờ bắt đầu">
                {slots
                  .filter((s) => s.available)
                  .map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      role="radio"
                      aria-checked={time === s.time}
                      onClick={() => setTime(s.time)}
                      className={`min-h-[44px] rounded-[10px] text-[15px] font-semibold ${
                        time === s.time ? "bg-blue-600 text-white" : "border border-slate-300 bg-white text-slate-700 hover:border-blue-600"
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-100 px-4 py-3 text-slate-600">
                Ngày này không còn khung giờ trống{caregiver ? " của nhân viên đã chọn" : ""}. Bạn thử chọn ngày khác
                {caregiver ? " hoặc để đơn vị phân công" : ""} nhé.
              </p>
            )}
            <p className="mt-2 text-[13px] text-slate-500">Lịch cần đặt trước ít nhất {props.minLeadHours} giờ.</p>
          </div>
        </section>
      </div>

      {/* Tóm tắt + nút */}
      <aside>
        <div className="card shadow-booking lg:sticky lg:top-24">
          <h2 className="h3">Tóm tắt</h2>
          <dl className="mt-4 space-y-2 text-[15px]">
            <div>
              <dt className="text-sm text-slate-500">Đơn vị</dt>
              <dd className="font-medium text-slate-900">{props.provider.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Gói</dt>
              <dd className="font-medium text-slate-900">{service.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Thời gian</dt>
              <dd className="font-medium text-slate-900">
                {start && end ? (
                  <>
                    {formatDate(start)} · {formatTime(start)} – {service.pricingUnit === "MONTH" ? formatDate(end) : formatTime(end)}
                  </>
                ) : (
                  <span className="text-slate-400">Chưa chọn giờ</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Nhân viên</dt>
              <dd className="font-medium text-slate-900">{caregiver?.fullName ?? "Đơn vị phân công"}</dd>
            </div>
          </dl>
          <hr className="my-4 border-slate-200" />
          <dl className="space-y-1.5 text-[15px]">
            <div className="flex justify-between">
              <dt>
                {formatVND(line.unitPrice)} × {quantity} {unit}
              </dt>
              <dd>{formatVND(line.listAmount)}</dd>
            </div>
            {sale && (
              <div className="flex justify-between text-red-600">
                <dt>Giảm giá khuyến mãi</dt>
                <dd>-{formatVND(line.saleDiscountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between pt-2 text-lg font-bold text-slate-900">
              <dt>Tạm tính</dt>
              <dd className="text-blue-600">{formatVND(line.subtotalAmount)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[13px] text-slate-500">Mã giảm giá nhập ở bước Giỏ hàng. Không thu phí dịch vụ.</p>

          {error && (
            <div className="mt-4">
              <FormMessage>{error}</FormMessage>
            </div>
          )}
          {added && (
            <div className="mt-4">
              <FormMessage type="success">
                <span className="inline-flex items-center gap-1">
                  <Check className="h-4 w-4" aria-hidden /> Đã thêm vào giỏ.
                </span>{" "}
                <a href="/gio-hang" className="font-semibold underline">
                  Xem giỏ hàng
                </a>
              </FormMessage>
            </div>
          )}

          {/* Nút: dính đáy trên điện thoại */}
          <div className="fixed inset-x-0 bottom-16 z-30 flex gap-2 border-t border-slate-200 bg-white p-3 lg:static lg:mt-5 lg:border-0 lg:p-0">
            {props.cartItemId ? (
              <Button variant="cta" className="flex-1" disabled={pending} onClick={() => submit("cart")}>
                {pending && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />} Cập nhật lịch
              </Button>
            ) : (
              <>
                <Button variant="secondary" className="flex-1" disabled={pending} onClick={() => submit("cart")}>
                  <ShoppingCart className="h-5 w-5" aria-hidden /> Thêm vào giỏ
                </Button>
                <Button variant="cta" className="flex-1" disabled={pending} onClick={() => submit("now")}>
                  {pending && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />} Đặt ngay
                </Button>
              </>
            )}
          </div>
          {!props.isLoggedIn && <p className="mt-3 hidden text-center text-[13px] text-slate-500 lg:block">Bạn sẽ được chuyển tới trang đăng nhập trước khi thêm vào giỏ.</p>}
        </div>
      </aside>

      <Modal
        open={!!conflict}
        onClose={() => setConflict(null)}
        title="Giỏ hàng đang có gói của đơn vị khác"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConflict(null)}>
              Giữ giỏ
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const mode = conflict!.mode;
                setConflict(null);
                submit(mode, true);
              }}
            >
              Xóa giỏ để thêm
            </Button>
          </>
        }
      >
        <p>
          Mỗi giỏ hàng chỉ gồm gói của một đơn vị. Giỏ của bạn đang có lịch của <b>{conflict?.provider}</b>. Bạn muốn xóa giỏ hiện tại để thêm lịch của{" "}
          <b>{props.provider.name}</b>?
        </p>
      </Modal>
    </div>
  );
}
