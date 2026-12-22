import { formatMillion } from "@/lib/format";

export type BarDatum = { key: string; label: string; value: number; tooltip: string[] };

/** Trục y "đẹp": 0 → max làm tròn, 4 vạch */
function niceTicks(max: number): number[] {
  if (max <= 0) return [0];
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

/**
 * Biểu đồ cột 1 chuỗi (dashboard admin): cột mảnh bo 4px phía trên, khe 2px, lưới nhạt,
 * tooltip khi rê chuột/focus bàn phím (vùng bấm cao hết khung), kèm bảng số liệu.
 */
export function BarChart({ data, title, valueLabel }: { data: BarDatum[]; title: string; valueLabel: string }) {
  const max = Math.max(0, ...data.map((d) => d.value));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;
  const labelEvery = Math.ceil(data.length / 8);
  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <div className="flex gap-2">
        {/* Trục y */}
        <div className="relative h-56 w-14 shrink-0 text-right text-xs text-slate-500" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `calc(${(t / top) * 100}% - 8px)` }}>
              {t === 0 ? "0" : formatMillion(t).replace("đ", "")}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* Lưới */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56" aria-hidden>
            {ticks.map((t) => (
              <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-slate-300" : "border-slate-100"}`} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
          </div>
          <ul className="relative flex h-56 items-end gap-[2px]" aria-label={title}>
            {data.map((d, i) => (
              <li key={d.key} className="group relative flex h-full min-w-0 flex-1 items-end justify-center">
                <button
                  type="button"
                  className="absolute inset-0 rounded focus-visible:outline-2"
                  aria-label={`${d.label}: ${d.tooltip.join(", ")}`}
                />
                <div
                  className="pointer-events-none w-full max-w-[28px] rounded-t bg-blue-600 group-hover:bg-blue-700 group-focus-within:bg-blue-700"
                  style={{ height: d.value > 0 ? `max(2px, ${(d.value / top) * 100}%)` : 0 }}
                />
                <div
                  role="tooltip"
                  className={`pointer-events-none absolute bottom-full z-10 mb-2 hidden w-max max-w-[220px] rounded-xl ${
                    // Cột sát mép: căn tooltip vào trong để không tràn khung
                    i < data.length / 4 ? "left-0" : i >= (data.length * 3) / 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                  } bg-slate-900 px-3 py-2 text-xs text-white shadow-modal group-hover:block group-focus-within:block`}
                >
                  <div className="font-semibold">{d.label}</div>
                  {d.tooltip.map((t) => (
                    <div key={t}>{t}</div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {/* Nhãn trục x (thưa bớt) */}
          <div className="mt-1 flex gap-[2px] overflow-hidden text-xs text-slate-500" aria-hidden>
            {data.map((d, i) => (
              <span key={d.key} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
                {i % labelEvery === 0 ? d.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-blue-600">Xem dạng bảng</summary>
        <div className="relative mt-2 max-h-72 overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[13px] font-semibold uppercase text-slate-500">
                <th className="py-2 pr-3">Thời gian</th>
                <th className="py-2 text-right">{valueLabel}</th>
                <th className="py-2 pl-3">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.key} className="border-b border-slate-100">
                  <td className="py-1.5 pr-3">{d.label}</td>
                  <td className="py-1.5 text-right tabular-nums">{d.value.toLocaleString("vi-VN").replace(/,/g, ".")}</td>
                  <td className="py-1.5 pl-3 text-slate-500">{d.tooltip.slice(1).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
