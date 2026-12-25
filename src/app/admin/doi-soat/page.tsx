import Link from "next/link";
import { BadgeCheck, Landmark } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { generatePayouts } from "@/lib/payouts";
import { formatDateShort, formatDateTime, formatVND } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterBar } from "@/components/layout/FilterBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage } from "@/components/ui/Field";
import { PAYOUT_STATUS, Pill } from "@/components/ui/Pill";
import { ConfirmAction } from "@/components/form/ActionForm";
import { PayoutBookings } from "@/components/payout/PayoutBookings";
import { markPayoutPaidAction } from "@/app/actions/admin";

export const metadata = { title: "Đối soát" };

export default async function AdminPayoutsPage({ searchParams }: { searchParams: Promise<{ q?: string; "trang-thai"?: string; ky?: string }> }) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/doi-soat");
  const created = await generatePayouts();
  const q = sp.q?.trim() ?? "";
  const status = sp["trang-thai"] === "PAID" || sp["trang-thai"] === "PENDING" ? sp["trang-thai"] : "";
  const [payouts, pendingSum] = await Promise.all([
    prisma.providerPayout.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q ? { provider: { name: { contains: q, mode: "insensitive" } } } : {}),
      },
      include: {
        provider: { select: { name: true, bankName: true, bankAccountNumber: true, bankAccountName: true } },
        payer: { select: { fullName: true } },
      },
      // "PENDING" > "PAID" theo chữ cái: sắp giảm dần để kỳ chờ chuyển lên đầu
      orderBy: [{ status: "desc" }, { periodStart: "desc" }, { payoutAmount: "desc" }],
      take: 200,
    }),
    prisma.providerPayout.aggregate({ where: { status: "PENDING" }, _sum: { payoutAmount: true, commissionAmount: true }, _count: { _all: true } }),
  ]);
  const selected = sp.ky ? payouts.find((p) => p.id === sp.ky) : null;

  return (
    <div>
      <PageHeader
        title="Đối soát"
        description="Kỳ đối soát được lập tự động khi mở trang này, từ ngày đối soát hằng tuần. Chuyển khoản cho đơn vị ngoài hệ thống rồi bấm xác nhận kèm mã giao dịch."
      />
      {created > 0 && (
        <div className="mb-4">
          <FormMessage type="info">Vừa lập {created} kỳ đối soát mới.</FormMessage>
        </div>
      )}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Kỳ chờ chuyển</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">{pendingSum._count._all}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Cần chuyển cho đơn vị</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{formatVND(pendingSum._sum.payoutAmount ?? 0)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Hoa hồng sàn (các kỳ chờ)</p>
          <p className="mt-1 text-2xl font-bold text-green-700">{formatVND(pendingSum._sum.commissionAmount ?? 0)}</p>
        </div>
      </div>

      <FilterBar
        basePath="/admin/doi-soat"
        q={q}
        placeholder="Tìm theo tên đơn vị"
        selects={[
          {
            name: "trang-thai",
            label: "Trạng thái",
            value: status,
            options: [
              { value: "", label: "Mọi trạng thái" },
              { value: "PENDING", label: "Chờ chuyển" },
              { value: "PAID", label: "Đã chuyển" },
            ],
          },
        ]}
      />

      {payouts.length === 0 ? (
        <EmptyState icon={Landmark} title="Không có kỳ đối soát phù hợp" />
      ) : (
        <ul className="space-y-3">
          {payouts.map((p) => {
            const st = PAYOUT_STATUS[p.status];
            const hasBank = p.provider.bankName && p.provider.bankAccountNumber;
            const keep = new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { "trang-thai": status } : {}) });
            const isOpen = selected?.id === p.id;
            if (!isOpen) keep.set("ky", p.id);
            return (
              <li key={p.id} className={`card ${isOpen ? "border-2 border-blue-600" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="title">{p.provider.name}</h2>
                      <Pill tone={st?.tone ?? "slate"}>{st?.label ?? p.status}</Pill>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Kỳ {formatDateShort(p.periodStart)} – {formatDateShort(p.periodEnd)} · {p.bookingCount} lịch · giá trị {formatVND(p.grossAmount)} · hoa hồng{" "}
                      {formatVND(p.commissionAmount)}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {hasBank ? (
                        <>
                          <Landmark className="mr-1 inline h-4 w-4 align-[-3px] text-blue-600" aria-hidden />
                          {p.provider.bankName} · <span className="font-mono">{p.provider.bankAccountNumber}</span> · {p.provider.bankAccountName}
                        </>
                      ) : (
                        <span className="text-red-600">Đơn vị chưa khai báo tài khoản ngân hàng</span>
                      )}
                    </p>
                    {p.status === "PAID" && (
                      <p className="mt-1 text-[13px] text-slate-500">
                        Đã chuyển {p.paidAt ? formatDateTime(p.paidAt) : ""} · mã {p.transferReference}
                        {p.payer ? ` · ${p.payer.fullName}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-xl font-bold text-blue-600">{formatVND(p.payoutAmount)}</p>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link href={`/admin/doi-soat${keep.size ? `?${keep}` : ""}`} className="inline-flex min-h-[44px] items-center px-3 font-semibold text-blue-600 hover:underline">
                        {isOpen ? "Ẩn chi tiết" : "Xem lịch đặt"}
                      </Link>
                      {p.status === "PENDING" && (
                        <ConfirmAction
                          action={markPayoutPaidAction}
                          hidden={{ id: p.id }}
                          label="Xác nhận đã chuyển"
                          icon={<BadgeCheck className="h-5 w-5" aria-hidden />}
                          variant="success"
                          title="Xác nhận đã chuyển khoản"
                          description={
                            <p>
                              Chuyển <b>{formatVND(p.payoutAmount)}</b> cho {p.provider.name}
                              {hasBank ? ` (${p.provider.bankName} ${p.provider.bankAccountNumber})` : ""}, sau đó nhập mã giao dịch.
                            </p>
                          }
                          fields={[{ name: "transferReference", label: "Mã giao dịch chuyển khoản", required: true, placeholder: "FT26357123456" }]}
                          confirmLabel="Xác nhận"
                          confirmVariant="success"
                        />
                      )}
                    </div>
                  </div>
                </div>
                {isOpen && <PayoutBookings payoutId={p.id} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
