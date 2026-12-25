import type { Prisma } from "@prisma/client";
import { UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDateShort, formatPhone, formatVND } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, FilterBar } from "@/components/layout/FilterBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/Pill";
import { LockButton } from "../LockButton";

export const metadata = { title: "Quản lý khách hàng" };

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; "trang-thai"?: string }> }) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/khach-hang");
  const q = sp.q?.trim() ?? "";
  const status = sp["trang-thai"] === "LOCKED" || sp["trang-thai"] === "ACTIVE" ? sp["trang-thai"] : "";
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q.replace(/\s/g, "") } },
          ],
        }
      : {}),
  };
  const customers = await prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
  const stats = await prisma.order.groupBy({
    by: ["customerId"],
    where: { customerId: { in: customers.map((c) => c.id) }, paidAt: { not: null } },
    _count: { _all: true },
    _sum: { totalAmount: true, refundedAmount: true },
  });
  const byId = new Map(stats.map((s) => [s.customerId, s]));

  return (
    <div>
      <PageHeader title="Quản lý khách hàng" description={`${customers.length} khách hàng`} />
      <FilterBar
        basePath="/admin/khach-hang"
        q={q}
        placeholder="Tìm theo họ tên, email, số điện thoại"
        selects={[
          {
            name: "trang-thai",
            label: "Trạng thái",
            value: status,
            options: [
              { value: "", label: "Tất cả trạng thái" },
              { value: "ACTIVE", label: "Đang hoạt động" },
              { value: "LOCKED", label: "Đang bị khóa" },
            ],
          },
        ]}
      />
      {customers.length === 0 ? (
        <EmptyState icon={UserRound} title="Không tìm thấy khách hàng" description="Bạn thử từ khóa hoặc bộ lọc khác." />
      ) : (
        <DataTable head={["Khách hàng", "Liên hệ", "Đơn đã thanh toán", "Tham gia", "Trạng thái", ""]} minWidth={900}>
          {customers.map((c) => {
            const s = byId.get(c.id);
            const locked = c.status === "LOCKED";
            return (
              <tr key={c.id}>
                <td className="font-semibold text-slate-900">{c.fullName}</td>
                <td>
                  <div>{c.email}</div>
                  <div className="text-[13px] text-slate-500">{formatPhone(c.phone) || "—"}</div>
                </td>
                <td>
                  {s ? (
                    <>
                      {s._count._all} đơn
                      <div className="text-[13px] text-slate-500">{formatVND((s._sum.totalAmount ?? 0) - (s._sum.refundedAmount ?? 0))}</div>
                    </>
                  ) : (
                    <span className="text-slate-400">Chưa có</span>
                  )}
                </td>
                <td className="text-slate-600">{formatDateShort(c.createdAt)}</td>
                <td>
                  <div className="flex flex-col items-start gap-1">
                    {locked ? <Pill tone="red">Đang bị khóa</Pill> : <Pill tone="green">Hoạt động</Pill>}
                    {locked && c.lockedReason && <span className="max-w-[220px] text-[13px] text-slate-500">{c.lockedReason}</span>}
                  </div>
                </td>
                <td>
                  <div className="flex justify-end">
                    <LockButton userId={c.id} locked={locked} name={c.fullName} what="khách hàng" />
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
