import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ExternalLink, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDateShort, formatPhone } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, FilterBar } from "@/components/layout/FilterBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { PROVIDER_STATUS, Pill } from "@/components/ui/Pill";
import { RatingInline } from "@/components/ui/Stars";
import { LockButton } from "../LockButton";

export const metadata = { title: "Quản lý đối tác" };

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "APPROVED", label: "Đã duyệt" },
  { value: "PENDING", label: "Chờ duyệt" },
  { value: "REJECTED", label: "Bị từ chối" },
  { value: "LOCKED", label: "Đang bị khóa" },
];

export default async function AdminProvidersPage({ searchParams }: { searchParams: Promise<{ q?: string; "trang-thai"?: string }> }) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/doi-tac");
  const q = sp.q?.trim() ?? "";
  const status = sp["trang-thai"] ?? "";
  const where: Prisma.ProviderWhereInput = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { owner: { email: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(status === "LOCKED" ? { owner: { status: "LOCKED" } } : ["APPROVED", "PENDING", "REJECTED"].includes(status) ? { status } : {}),
  };
  const providers = await prisma.provider.findMany({
    where,
    include: {
      owner: { select: { id: true, fullName: true, email: true, status: true, lockedReason: true } },
      _count: { select: { services: { where: { status: "ACTIVE" } }, caregivers: { where: { status: "ACTIVE" } } } },
    },
    orderBy: [{ status: "asc" }, { name: "asc" }],
    take: 200,
  });

  return (
    <div>
      <PageHeader title="Quản lý đối tác" description={`${providers.length} đơn vị`} />
      <FilterBar
        basePath="/admin/doi-tac"
        q={q}
        placeholder="Tìm theo tên, email, số điện thoại"
        selects={[{ name: "trang-thai", label: "Trạng thái", value: status, options: STATUS_OPTIONS }]}
      />
      {providers.length === 0 ? (
        <EmptyState icon={Store} title="Không tìm thấy đơn vị" description="Bạn thử từ khóa hoặc bộ lọc khác." />
      ) : (
        <DataTable head={["Đơn vị", "Chủ tài khoản", "Trạng thái", "Đánh giá", "Hoạt động", ""]} minWidth={980}>
          {providers.map((p) => {
            const locked = p.owner.status === "LOCKED";
            const st = PROVIDER_STATUS[p.status];
            return (
              <tr key={p.id}>
                <td>
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-[13px] text-slate-500">
                    {formatPhone(p.phone)} · tham gia {formatDateShort(p.createdAt)}
                  </div>
                </td>
                <td>
                  <div>{p.owner.fullName}</div>
                  <div className="text-[13px] text-slate-500">{p.owner.email}</div>
                </td>
                <td>
                  <div className="flex flex-col items-start gap-1">
                    <Pill tone={st?.tone ?? "slate"}>{st?.label ?? p.status}</Pill>
                    {locked && <Pill tone="red">Đang bị khóa</Pill>}
                    {locked && p.owner.lockedReason && <span className="max-w-[220px] text-[13px] text-slate-500">{p.owner.lockedReason}</span>}
                    {p.status === "REJECTED" && p.rejectionReason && <span className="max-w-[220px] text-[13px] text-slate-500">{p.rejectionReason}</span>}
                  </div>
                </td>
                <td>{p.ratingCount > 0 ? <RatingInline value={p.ratingAvg} count={p.ratingCount} /> : <span className="text-slate-400">—</span>}</td>
                <td className="text-sm text-slate-600">
                  {p.completedBookingCount} lịch hoàn thành
                  <br />
                  {p._count.services} gói · {p._count.caregivers} nhân viên
                </td>
                <td>
                  <div className="flex justify-end gap-2">
                    {p.status === "APPROVED" && !locked && (
                      <Link
                        href={`/nha-cung-cap/${p.slug ?? p.id}`}
                        target="_blank"
                        aria-label={`Xem trang ${p.name}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full text-blue-600 hover:bg-blue-50"
                      >
                        <ExternalLink className="h-5 w-5" aria-hidden />
                      </Link>
                    )}
                    {p.status === "PENDING" && (
                      <Link href="/admin/duyet-doi-tac" className="self-center text-sm font-semibold text-blue-600 hover:underline">
                        Xem hồ sơ
                      </Link>
                    )}
                    <LockButton userId={p.owner.id} locked={locked} name={p.name} what="đơn vị" />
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
