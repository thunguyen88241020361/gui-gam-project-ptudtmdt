import Link from "next/link";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { BOOKING_STATUSES, BOOKING_STATUS_META } from "@/lib/booking-status";
import { formatMillion, formatVND, vnParts } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { BarChart, type BarDatum } from "@/components/charts/BarChart";
import { RatingInline } from "@/components/ui/Stars";

export const metadata = { title: "Tổng quan" };

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ theo?: string }> }) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/tong-quan");
  await runLazyJobs();
  const byMonth = sp.theo === "thang";
  const now = new Date();
  const p = vnParts(now);

  // Khung thời gian biểu đồ: 30 ngày gần nhất hoặc 12 tháng gần nhất (giờ VN)
  const buckets: { key: string; label: string }[] = [];
  let from: Date;
  if (byMonth) {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(p.year, p.month - 1 - i, 1));
      buckets.push({ key: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`, label: `T${d.getUTCMonth() + 1}/${String(d.getUTCFullYear()).slice(2)}` });
    }
    from = new Date(Date.UTC(p.year, p.month - 12, 1) - 7 * 3_600_000);
  } else {
    const todayVn = Date.UTC(p.year, p.month - 1, p.day);
    for (let i = 29; i >= 0; i--) {
      const d = new Date(todayVn - i * DAY);
      buckets.push({ key: d.toISOString().slice(0, 10), label: `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}` });
    }
    from = new Date(todayVn - 29 * DAY - 7 * 3_600_000);
  }

  const [totals, statusCounts, pendingProviders, recent, topProviders, topServices, paidOrders] = await Promise.all([
    prisma.booking.aggregate({
      where: { status: "COMPLETED" },
      _sum: { totalAmount: true, commissionAmount: true, voucherDiscountAmount: true },
      _count: { _all: true },
    }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.provider.count({ where: { status: "PENDING" } }),
    prisma.booking.findMany({
      where: { status: "COMPLETED", completedAt: { gte: from } },
      select: { completedAt: true, totalAmount: true, commissionAmount: true, voucherDiscountAmount: true },
    }),
    prisma.provider.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ completedBookingCount: "desc" }, { ratingAvg: "desc" }],
      take: 5,
      select: { id: true, name: true, completedBookingCount: true, ratingAvg: true, ratingCount: true },
    }),
    prisma.service.findMany({
      orderBy: { soldCount: "desc" },
      take: 5,
      select: { id: true, name: true, soldCount: true, provider: { select: { name: true } } },
    }),
    prisma.order.count({ where: { paidAt: { not: null } } }),
  ]);

  const revenue = totals._sum.totalAmount ?? 0;
  const platform = (totals._sum.commissionAmount ?? 0) - (totals._sum.voucherDiscountAmount ?? 0);

  const sums = new Map<string, { revenue: number; platform: number; count: number }>();
  for (const b of recent) {
    const v = vnParts(b.completedAt!);
    const key = byMonth ? `${v.year}-${pad(v.month)}` : `${v.year}-${pad(v.month)}-${pad(v.day)}`;
    const s = sums.get(key) ?? { revenue: 0, platform: 0, count: 0 };
    s.revenue += b.totalAmount;
    s.platform += b.commissionAmount - b.voucherDiscountAmount;
    s.count += 1;
    sums.set(key, s);
  }
  const chart: BarDatum[] = buckets.map((bk) => {
    const s = sums.get(bk.key) ?? { revenue: 0, platform: 0, count: 0 };
    return {
      key: bk.key,
      label: bk.label,
      value: s.revenue,
      tooltip: [`Doanh thu ${formatVND(s.revenue)}`, `Doanh thu sàn ${formatVND(s.platform)}`, `${s.count} lịch hoàn thành`],
    };
  });
  const periodRevenue = chart.reduce((a, d) => a + d.value, 0);
  const counts = Object.fromEntries(statusCounts.map((s) => [s.status, s._count._all])) as Record<string, number>;
  const totalBookings = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <PageHeader title="Tổng quan" description="Doanh thu tính trên các lịch đặt đã hoàn thành." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Doanh thu tổng" value={formatMillion(revenue)} note={`${totals._count._all} lịch hoàn thành`} />
        <Tile label="Doanh thu sàn" value={formatMillion(platform)} note="Hoa hồng trừ phần mã giảm giá sàn chịu" />
        <Tile label="Đơn đã thanh toán" value={String(paidOrders)} note={`${totalBookings} lịch đặt`} />
        <Link href="/admin/duyet-doi-tac" className="card group block hover:border-blue-300">
          <p className="text-sm text-slate-500">Đơn vị chờ duyệt</p>
          <p className={`mt-1 text-[28px] font-bold leading-9 ${pendingProviders ? "text-amber-700" : "text-slate-900"}`}>{pendingProviders}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-blue-600">
            <BadgeCheck className="h-4 w-4" aria-hidden /> Đi tới duyệt <ChevronRight className="h-4 w-4" aria-hidden />
          </p>
        </Link>
      </div>

      <section className="card mt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="h3">Doanh thu {byMonth ? "theo tháng" : "theo ngày"}</h2>
            <p className="mt-1 text-sm text-slate-600">
              {byMonth ? "12 tháng gần nhất" : "30 ngày gần nhất"}: <b className="text-slate-900">{formatVND(periodRevenue)}</b>
            </p>
          </div>
          <div role="tablist" aria-label="Khoảng thời gian" className="inline-flex rounded-xl bg-slate-100 p-1">
            <Link
              href="/admin/tong-quan"
              role="tab"
              aria-selected={!byMonth}
              className={`inline-flex min-h-[40px] items-center rounded-lg px-4 text-sm font-semibold ${!byMonth ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
            >
              Theo ngày
            </Link>
            <Link
              href="/admin/tong-quan?theo=thang"
              role="tab"
              aria-selected={byMonth}
              className={`inline-flex min-h-[40px] items-center rounded-lg px-4 text-sm font-semibold ${byMonth ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
            >
              Theo tháng
            </Link>
          </div>
        </div>
        <div className="mt-8">
          <BarChart data={chart} title={`Doanh thu ${byMonth ? "theo tháng" : "theo ngày"}`} valueLabel="Doanh thu (đồng)" />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card">
          <h2 className="h3">Lịch đặt theo trạng thái</h2>
          <ul className="mt-4 space-y-3">
            {BOOKING_STATUSES.map((s) => {
              const n = counts[s] ?? 0;
              const meta = BOOKING_STATUS_META[s];
              return (
                <li key={s}>
                  <Link href={`/admin/don-hang?lich-dat=${s}`} className="block rounded-lg hover:bg-slate-50">
                    <div className="flex items-center justify-between gap-3 text-[15px]">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}>{meta.label}</span>
                      <span className="font-semibold tabular-nums text-slate-900">{n}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-100" aria-hidden>
                      <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${totalBookings ? (n / totalBookings) * 100 : 0}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <h2 className="h3">Đơn vị nổi bật</h2>
          <ol className="mt-4 space-y-3">
            {topProviders.map((tp, i) => (
              <li key={tp.id} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{tp.name}</p>
                  <div className="flex flex-wrap items-center gap-x-3 text-sm text-slate-600">
                    <span>{tp.completedBookingCount} lịch hoàn thành</span>
                    {tp.ratingCount > 0 && <RatingInline value={tp.ratingAvg} count={tp.ratingCount} />}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <h2 className="h3">Gói bán chạy</h2>
          <ol className="mt-4 space-y-3">
            {topServices.map((ts, i) => (
              <li key={ts.id} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{ts.name}</p>
                  <p className="text-sm text-slate-600">
                    {ts.provider.name} · đã bán {ts.soldCount}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-[28px] font-bold leading-9 text-slate-900">{value}</p>
      {note && <p className="mt-1 text-[13px] text-slate-500">{note}</p>}
    </div>
  );
}
