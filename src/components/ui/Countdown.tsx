"use client";

import { useEffect, useState } from "react";

/** Đồng hồ đếm ngược tới thời điểm `to` (ISO) — dùng cho flash sale */
export function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, target - (now ?? target));
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const cell = (v: number) => (
    // Trước khi chạy ở trình duyệt chưa biết giờ hiện tại: hiện "--" thay vì 00 (trông như đã hết giờ)
    <span className="inline-flex min-w-9 justify-center rounded-lg bg-slate-900 px-1.5 py-1 font-bold tabular-nums text-white">
      {now === null ? "--" : String(v).padStart(2, "0")}
    </span>
  );
  return (
    <span className={`inline-flex items-center gap-1 text-sm ${className}`} aria-label={now === null ? undefined : `Còn ${h} giờ ${m} phút`}>
      {cell(h)}:{cell(m)}:{cell(s)}
    </span>
  );
}
