import Link from "next/link";
import { ChevronRight, ReceiptText } from "lucide-react";
import { requireProvider } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { generatePayouts } from "@/lib/payouts";
import { formatDateShort, formatDateTime, formatVND } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { PAYOUT_STATUS, Pill } from "@/components/ui/Pill";
import { PayoutBookings } from "@/components/payout/PayoutBookings";

export const metadata = { title: "Đối soát" };

export default async function ProviderPayoutsPage({ searchParams }: { searchParams: Promise<{ ky?: string }> }) {
  const sp = await searchParams;
  const { provider } = await requireProvider("/doi-tac/doi-soat");
  await generatePayouts();
  const [payouts, unsettled] = await Promise.all([
    prisma.providerPayout.findMany({ where: { providerId: provider.id }, orderBy: { periodStart: "desc" } }),
    prisma.booking.aggregate({
      where: { providerId: provider.id, status: "COMPLETED", payoutId: null },
      _count: { _all: true },
      _sum: { providerPayoutAmount: true },
    }),
  ]);
  const paid = payouts.filter((p) => p.status === "PAID").reduce((s, p) => s + p.payoutAmount, 0);
  const waiting = payouts.filter((p) => p.status === "PENDING").reduce((s, p) => s + p.payoutAmount, 0);
  const selected = sp.ky ? payouts.find((p) => p.id === sp.ky) : null;

  return (
    <div>
      <PageHeader
        title="Đối soát"
        description="Gửi Gắm lập kỳ đối soát hằng tuần cho các lịch đặt đã hoàn thành và chuyển khoản cho đơn vị. Hoa hồng sàn tính trên giá trị dịch vụ sau khuyến mãi; mã giảm giá do sàn chịu."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Đã nhận" value={formatVND(paid)} tone="text-green-700" />
        <Stat label="Chờ chuyển" value={formatVND(waiting)} tone="text-amber-700" />
        <Stat
          label="Chưa vào kỳ đối soát"
          value={formatVND(unsettled._sum.providerPayoutAmount ?? 0)}
          note={`${unsettled._count._all} lịch hoàn thành`}
        />
      </div>

      {selected && (
        <section className="card mt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="h3">
                Kỳ {formatDateShort(selected.periodStart)} – {formatDateShort(selected.periodEnd)}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {selected.status === "PAID"
                  ? `Đã chuyển ${selected.paidAt ? formatDateTime(selected.paidAt) : ""}${selected.transferReference ? ` · Mã giao dịch ${selected.transferReference}` : ""}`
                  : "Gửi Gắm sẽ chuyển khoản trong 1–3 ngày làm việc."}
              </p>
            </div>
            <Link href="/doi-tac/doi-soat" className="text-sm font-semibold text-blue-600 hover:underline">
              Đóng chi tiết
            </Link>
          </div>
          <PayoutBookings payoutId={selected.id} />
        </section>
      )}

      <h2 className="h3 mt-8">Các kỳ đối soát</h2>
      {payouts.length === 0 ? (
        <div className="mt-4">
          <EmptyState icon={ReceiptText} title="Chưa có kỳ đối soát" description="Kỳ đầu tiên được lập vào Thứ Hai sau tuần có lịch đặt hoàn thành." />
        </div>
      ) : (
        <PayoutTable
          rows={payouts.map((p) => ({ ...p, href: `/doi-tac/doi-soat?ky=${p.id}`, selected: p.id === selected?.id }))}
        />
      )}
    </div>
  );
}

function Stat({ label, value, tone = "text-slate-900", note }: { label: string; value: string; tone?: string; note?: string }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${tone}`}>{value}</p>
      {note && <p className="mt-1 text-[13px] text-slate-500">{note}</p>}
    </div>
  );
}

function PayoutTable({
  rows,
}: {
  rows: {
    id: string;
    periodStart: Date;
    periodEnd: Date;
    bookingCount: number;
    grossAmount: number;
    commissionAmount: number;
    payoutAmount: number;
    status: string;
    href: string;
    selected: boolean;
  }[];
}) {
  return (
    <div className="relative mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[720px] text-left text-[15px]">
        <thead>
          <tr className="border-b border-slate-200 text-[13px] font-semibold uppercase text-slate-500">
            <th className="px-4 py-3">Kỳ</th>
            <th className="px-4 py-3 text-right">Số lịch</th>
            <th className="px-4 py-3 text-right">Giá trị dịch vụ</th>
            <th className="px-4 py-3 text-right">Hoa hồng</th>
            <th className="px-4 py-3 text-right">Đơn vị nhận</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3"><span className="sr-only">Chi tiết</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className={`border-b border-slate-200 last:border-0 ${p.selected ? "bg-blue-50" : ""}`}>
              <td className="h-16 px-4 font-medium text-slate-900">
                {formatDateShort(p.periodStart)} – {formatDateShort(p.periodEnd)}
              </td>
              <td className="px-4 text-right">{p.bookingCount}</td>
              <td className="px-4 text-right">{formatVND(p.grossAmount)}</td>
              <td className="px-4 text-right text-slate-600">−{formatVND(p.commissionAmount)}</td>
              <td className="px-4 text-right font-bold text-blue-600">{formatVND(p.payoutAmount)}</td>
              <td className="px-4">
                <Pill tone={PAYOUT_STATUS[p.status]?.tone ?? "slate"}>{PAYOUT_STATUS[p.status]?.label ?? p.status}</Pill>
              </td>
              <td className="px-4 text-right">
                <Link href={p.href} className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-blue-600 hover:underline">
                  Chi tiết <ChevronRight className="h-4 w-4" aria-hidden />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
