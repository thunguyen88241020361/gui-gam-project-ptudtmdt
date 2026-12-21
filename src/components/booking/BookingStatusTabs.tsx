import Link from "next/link";
import { BOOKING_TABS } from "@/lib/booking-status";

/**
 * Tab lọc lịch đặt theo trạng thái (?trang-thai=...). Dùng chung trang 06 (khách) và 08.5 (đối tác).
 * `counts` lấy từ countBookingsByStatus().
 */
export function BookingStatusTabs({
  basePath,
  current,
  counts,
  keep = {},
}: {
  basePath: string;
  current: string;
  counts: Record<string, number>;
  keep?: Record<string, string | undefined>;
}) {
  return (
    <nav aria-label="Lọc theo trạng thái" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-2 border-b border-slate-200">
        {BOOKING_TABS.map((t) => {
          const active = current === t.key;
          const sp = new URLSearchParams();
          for (const [k, v] of Object.entries(keep)) if (v) sp.set(k, v);
          if (t.key !== "ALL") sp.set("trang-thai", t.key);
          const href = `${basePath}${sp.size ? `?${sp}` : ""}`;
          const count = counts[t.key] ?? 0;
          return (
            <li key={t.key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-sm font-semibold ${
                  active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {t.label}
                {count > 0 && (
                  <span className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
