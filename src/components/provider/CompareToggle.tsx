"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, GitCompareArrows, X } from "lucide-react";
import { COMPARE_MAX, setCompare, useCompareIds } from "./compare-store";
import { buttonClass } from "@/components/ui/Button";

/** Ô "So sánh" trên thẻ đơn vị */
export function CompareToggle({ providerId }: { providerId: string }) {
  const ids = useCompareIds();
  const [warn, setWarn] = useState(false);
  const checked = ids.includes(providerId);
  return (
    <div className="relative">
      <button
        type="button"
        aria-pressed={checked}
        onClick={() => {
          if (checked) setCompare(ids.filter((i) => i !== providerId));
          else if (ids.length >= COMPARE_MAX) {
            setWarn(true);
            setTimeout(() => setWarn(false), 2500);
          } else setCompare([...ids, providerId]);
        }}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-3 text-sm font-semibold ${
          checked ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        <span className={`flex h-[18px] w-[18px] items-center justify-center rounded border ${checked ? "border-blue-600 bg-blue-600" : "border-slate-300 bg-white"}`}>
          {checked && <Check className="h-3.5 w-3.5 text-white" aria-hidden />}
        </span>
        So sánh
      </button>
      {warn && (
        <p role="alert" className="absolute bottom-full left-0 z-10 mb-1 w-56 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white">
          Chỉ so sánh tối đa {COMPARE_MAX} đơn vị. Bỏ bớt một đơn vị để chọn thêm.
        </p>
      )}
    </div>
  );
}

/** Thanh nổi cuối màn hình khi đã chọn đơn vị để so sánh */
export function CompareBar({ category }: { category?: string }) {
  const ids = useCompareIds();
  if (ids.length === 0) return null;
  const href = `/so-sanh?ids=${ids.join(",")}${category ? `&loai=${category}` : ""}`;
  return (
    <div className="fixed inset-x-0 bottom-16 z-30 px-4 lg:bottom-6">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 pl-5 shadow-booking">
        <div className="flex items-center gap-2 text-[15px]">
          <GitCompareArrows className="h-5 w-5 text-blue-600" aria-hidden />
          Đã chọn <b className="text-slate-900">{ids.length}</b>/{COMPARE_MAX} đơn vị
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCompare([])} className={buttonClass("ghost", "px-3")} aria-label="Bỏ chọn tất cả">
            <X className="h-5 w-5" aria-hidden />
          </button>
          <Link href={href} aria-disabled={ids.length < 2} className={buttonClass("primary")}>
            {ids.length < 2 ? "Chọn thêm 1 đơn vị" : "So sánh ngay"}
          </Link>
        </div>
      </div>
    </div>
  );
}
