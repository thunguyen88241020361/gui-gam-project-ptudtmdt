import { BadgeCheck, Check, ShieldCheck, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDateTime, formatPhone } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmAction } from "@/components/form/ActionForm";
import { approveProviderAction, rejectProviderAction } from "@/app/actions/admin";

export const metadata = { title: "Duyệt đối tác" };

export default async function ApproveProvidersPage() {
  await requireRole("ADMIN", "/admin/duyet-doi-tac");
  const providers = await prisma.provider.findMany({
    where: { status: "PENDING" },
    include: {
      owner: { select: { fullName: true, email: true, phone: true, createdAt: true } },
      province: { select: { name: true } },
    },
    orderBy: { updatedAt: "asc" },
  });

  return (
    <div>
      <PageHeader title="Duyệt đối tác" description="Hồ sơ chờ lâu nhất xếp lên đầu. Đơn vị chỉ hiện trên sàn sau khi được duyệt." />
      {providers.length === 0 ? (
        <EmptyState icon={BadgeCheck} title="Không có hồ sơ chờ duyệt" description="Hồ sơ đăng ký đối tác mới sẽ hiện ở đây." />
      ) : (
        <ul className="space-y-4">
          {providers.map((p) => (
            <li key={p.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] text-slate-500">Gửi lúc {formatDateTime(p.updatedAt)}</p>
                  <h2 className="h3 mt-0.5">{p.name}</h2>
                </div>
                {p.hasInsurance && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Có bảo hiểm
                  </span>
                )}
              </div>
              <dl className="mt-4 grid gap-x-8 gap-y-3 text-[15px] md:grid-cols-2">
                <Item label="Người đại diện" value={`${p.owner.fullName} · ${formatPhone(p.owner.phone)} · ${p.owner.email}`} />
                <Item label="Liên hệ đơn vị" value={[formatPhone(p.phone), p.email].filter(Boolean).join(" · ") || "—"} />
                <Item label="Trụ sở" value={[p.headOfficeAddress, p.province?.name].filter(Boolean).join(", ") || "—"} />
                <Item label="Tài khoản tạo lúc" value={formatDateTime(p.owner.createdAt)} />
                <Item label="Giới thiệu" value={p.description || "—"} wide />
              </dl>
              <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                <ConfirmAction
                  action={rejectProviderAction}
                  hidden={{ id: p.id }}
                  label="Từ chối"
                  icon={<X className="h-5 w-5" aria-hidden />}
                  variant="danger"
                  title={`Từ chối hồ sơ ${p.name}?`}
                  description={<p>Đơn vị sẽ thấy lý do và có thể sửa hồ sơ để gửi lại.</p>}
                  fields={[
                    {
                      name: "reason",
                      label: "Lý do từ chối",
                      as: "textarea",
                      required: true,
                      placeholder: "Ví dụ: chưa có giấy phép hoạt động, thông tin liên hệ không xác minh được…",
                    },
                  ]}
                  confirmLabel="Từ chối hồ sơ"
                  confirmVariant="dangerSolid"
                />
                <ConfirmAction
                  action={approveProviderAction}
                  hidden={{ id: p.id }}
                  label="Duyệt"
                  icon={<Check className="h-5 w-5" aria-hidden />}
                  variant="success"
                  title={`Duyệt ${p.name}?`}
                  description={<p>Đơn vị được đăng nhập vào trang quản lý, thêm dịch vụ, nhân viên và bắt đầu nhận lịch đặt.</p>}
                  confirmLabel="Duyệt đối tác"
                  confirmVariant="success"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Item({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <dt className="text-[13px] text-slate-500">{label}</dt>
      <dd className="whitespace-pre-line text-slate-900">{value}</dd>
    </div>
  );
}
