"use client";

import { startTransition, useActionState, useRef } from "react";
import { Minus, Plus, TicketPercent, X } from "lucide-react";
import { applyVoucherAction, removeVoucherAction, updateCartQuantityAction } from "@/app/actions/cart";
import { Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { formatVND } from "@/lib/format";
import { quantityRange } from "@/lib/pricing";

/** Ô đổi số lượng của 1 dòng giỏ (server kiểm tra lại lịch trống và tính lại tổng) */
export function QuantityForm({ id, quantity, unit, min, max }: { id: string; quantity: number; unit: string; min: number; max: number | null }) {
  const [state, action, pending] = useActionState(updateCartQuantityAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const range = quantityRange({ pricingUnit: unit, minQuantity: min, maxQuantity: max });
  if (range.min === range.max) return <span className="text-sm text-slate-600">1 {PRICING_UNIT_LABEL[unit]}</span>;

  const submit = (q: number) => {
    const fd = new FormData();
    fd.set("id", id);
    fd.set("quantity", String(q));
    startTransition(() => action(fd));
  };
  return (
    <form ref={formRef} className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
      <div className={`flex items-center rounded-[10px] border border-slate-300 ${pending ? "opacity-60" : ""}`}>
        <button type="button" aria-label="Giảm số lượng" disabled={pending || quantity <= range.min} onClick={() => submit(quantity - 1)} className="flex h-11 w-11 items-center justify-center disabled:opacity-40">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="min-w-16 text-center text-[15px] font-semibold text-slate-900">
          {quantity} {PRICING_UNIT_LABEL[unit]}
        </span>
        <button type="button" aria-label="Tăng số lượng" disabled={pending || quantity >= range.max} onClick={() => submit(quantity + 1)} className="flex h-11 w-11 items-center justify-center disabled:opacity-40">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {state?.error && <p className="mt-1 max-w-xs text-[13px] text-red-600">{state.error}</p>}
    </form>
  );
}

export function VoucherForm({
  applied,
  storedCode,
  storedError,
}: {
  applied: { code: string; discount: number; name: string } | null;
  storedCode: string;
  storedError: string | null;
}) {
  const [state, action] = useActionState(applyVoucherAction, null);
  if (applied) {
    return (
      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2">
        <div className="flex items-center gap-2 text-sm text-green-700">
          <TicketPercent className="h-5 w-5" aria-hidden />
          <span>
            <b>{applied.code}</b> · giảm {formatVND(applied.discount)}
            <br />
            <span className="text-[13px]">{applied.name}</span>
          </span>
        </div>
        <form action={removeVoucherAction}>
          <button type="submit" aria-label="Bỏ mã giảm giá" className="flex h-11 w-11 items-center justify-center rounded-full text-green-700 hover:bg-green-100">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </form>
      </div>
    );
  }
  const error = state?.error ?? (storedCode ? storedError : null);
  return (
    <form action={action} className="mt-3">
      <div className="flex gap-2">
        <Input name="code" defaultValue={storedCode} placeholder="Nhập mã, ví dụ CHAOBAN50K" aria-label="Mã giảm giá" invalid={!!error} className="uppercase" />
        <SubmitButton variant="secondary">Áp dụng</SubmitButton>
      </div>
      {error && <p className="mt-1 text-[13px] text-red-600">{error}</p>}
    </form>
  );
}
