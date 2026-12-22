import Link from "next/link";
import { Pencil, Plus, Power, TicketPercent, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDateTime, formatVND } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/layout/FilterBar";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage } from "@/components/ui/Field";
import { Pill, type PillTone } from "@/components/ui/Pill";
import { ConfirmAction, QuickAction } from "@/components/form/ActionForm";
import { deleteVoucherAction, toggleVoucherAction } from "@/app/actions/admin";
import { VOUCHER_USED_WHERE } from "./data";

export const metadata = { title: "Quản lý mã giảm giá" };

export default async function AdminVouchersPage({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/ma-giam-gia");
  const vouchers = await prisma.voucher.findMany({
    include: { provider: { select: { name: true } }, _count: { select: { orders: true } } },
    orderBy: [{ isActive: "desc" }, { endsAt: "desc" }],
  });
  const used = await prisma.order.groupBy({
    by: ["voucherId"],
    where: { voucherId: { in: vouchers.map((v) => v.id) }, ...VOUCHER_USED_WHERE },
    _count: { _all: true },
    _sum: { voucherDiscountAmount: true },
  });
  const usedById = new Map(used.map((u) => [u.voucherId, u]));
  const now = new Date();
  const state = (v: (typeof vouchers)[number]): { label: string; tone: PillTone } => {
    if (!v.isActive) return { label: "Đã tắt", tone: "slate" };
    if (now < v.startsAt) return { label: "Sắp diễn ra", tone: "blue" };
    if (now >= v.endsAt) return { label: "Hết hạn", tone: "slate" };
    const u = usedById.get(v.id)?._count._all ?? 0;
    if (v.usageLimitTotal != null && u >= v.usageLimitTotal) return { label: "Hết lượt", tone: "amber" };
    return { label: "Đang áp dụng", tone: "green" };
  };

  return (
    <div>
      <PageHeader
        title="Quản lý mã giảm giá"
        description="Lượt đã dùng tính theo đơn chưa hết hạn thanh toán và chưa hoàn tiền toàn bộ."
        actions={
          <ButtonLink href="/admin/ma-giam-gia/moi">
            <Plus className="h-5 w-5" aria-hidden /> Tạo mã
          </ButtonLink>
        }
      />
      {sp["da-luu"] && (
        <div className="mb-4">
          <FormMessage type="success">{sp["da-luu"] === "them" ? "Đã tạo mã giảm giá." : "Đã lưu thay đổi."}</FormMessage>
        </div>
      )}
      {vouchers.length === 0 ? (
        <EmptyState icon={TicketPercent} title="Chưa có mã giảm giá" action={<ButtonLink href="/admin/ma-giam-gia/moi">Tạo mã</ButtonLink>} />
      ) : (
        <DataTable head={["Mã", "Mức giảm", "Điều kiện", "Thời hạn", "Đã dùng", "Trạng thái", ""]} minWidth={1100}>
          {vouchers.map((v) => {
            const st = state(v);
            const u = usedById.get(v.id);
            return (
              <tr key={v.id}>
                <td>
                  <div className="font-mono font-bold text-slate-900">{v.code}</div>
                  <div className="max-w-[220px] text-[13px] text-slate-500">{v.name}</div>
                </td>
                <td className="whitespace-nowrap font-semibold text-blue-600">
                  {v.discountType === "PERCENT" ? `${Number(v.discountValue)}%` : formatVND(Number(v.discountValue))}
                  {v.maxDiscountAmount && <div className="text-[13px] font-normal text-slate-500">tối đa {formatVND(v.maxDiscountAmount)}</div>}
                </td>
                <td className="text-sm text-slate-600">
                  Đơn từ {formatVND(v.minOrderAmount)}
                  <br />
                  {v.provider?.name ?? "Mọi đơn vị"}
                </td>
                <td className="whitespace-nowrap text-sm text-slate-600">
                  {formatDateTime(v.startsAt)}
                  <br />→ {formatDateTime(v.endsAt)}
                </td>
                <td className="whitespace-nowrap">
                  {u?._count._all ?? 0}
                  {v.usageLimitTotal != null ? ` / ${v.usageLimitTotal}` : ""} lượt
                  <div className="text-[13px] text-slate-500">
                    {v.usageLimitPerUser} lượt/khách · đã giảm {formatVND(u?._sum.voucherDiscountAmount ?? 0)}
                  </div>
                </td>
                <td>
                  <Pill tone={st.tone}>{st.label}</Pill>
                </td>
                <td>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Link href={`/admin/ma-giam-gia/${v.id}`} className={buttonClass("secondary")}>
                      <Pencil className="h-4 w-4" aria-hidden /> Sửa
                    </Link>
                    <QuickAction action={toggleVoucherAction} hidden={{ id: v.id }}>
                      <Power className="h-4 w-4" aria-hidden /> {v.isActive ? "Tắt" : "Bật"}
                    </QuickAction>
                    {v._count.orders === 0 && (
                      <ConfirmAction
                        action={deleteVoucherAction}
                        hidden={{ id: v.id }}
                        label="Xóa"
                        icon={<Trash2 className="h-4 w-4" aria-hidden />}
                        variant="danger"
                        title={`Xóa mã ${v.code}?`}
                        description={<p>Mã chưa được dùng trong đơn nào nên xóa được. Thao tác này không hoàn tác được.</p>}
                        confirmLabel="Xóa mã"
                        confirmVariant="dangerSolid"
                      />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>
      )}
    </div>
  );
}
