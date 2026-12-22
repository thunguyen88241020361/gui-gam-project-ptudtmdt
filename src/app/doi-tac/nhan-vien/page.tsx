import Link from "next/link";
import { Pencil, Plus, UserCheck, UserX, Users } from "lucide-react";
import { requireProvider } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatPhone } from "@/lib/format";
import { GENDER_LABEL } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage } from "@/components/ui/Field";
import { ImageBox } from "@/components/ui/ImageBox";
import { Pill } from "@/components/ui/Pill";
import { RatingInline } from "@/components/ui/Stars";
import { QuickAction } from "@/components/form/ActionForm";
import { toggleCaregiverAction } from "@/app/actions/provider";

export const metadata = { title: "Nhân viên chăm sóc" };

const SHORT_DAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const hhmm = (t: Date) => `${String(t.getUTCHours()).padStart(2, "0")}:${String(t.getUTCMinutes()).padStart(2, "0")}`;

export default async function CaregiversPage({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  const { provider } = await requireProvider("/doi-tac/nhan-vien");
  const caregivers = await prisma.caregiver.findMany({
    where: { providerId: provider.id },
    include: {
      services: { select: { service: { select: { name: true } } } },
      availability: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] },
      _count: { select: { bookings: { where: { status: { in: ["PENDING", "CONFIRMED"] }, startAt: { gte: new Date() } } } } },
    },
    orderBy: [{ status: "asc" }, { fullName: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Nhân viên chăm sóc"
        description={`${caregivers.filter((c) => c.status === "ACTIVE").length} nhân viên đang làm việc`}
        actions={
          <ButtonLink href="/doi-tac/nhan-vien/moi">
            <Plus className="h-5 w-5" aria-hidden /> Thêm nhân viên
          </ButtonLink>
        }
      />
      {sp["da-luu"] && (
        <div className="mb-4">
          <FormMessage type="success">{sp["da-luu"] === "them" ? "Đã thêm nhân viên." : "Đã lưu thay đổi."}</FormMessage>
        </div>
      )}

      {caregivers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Đơn vị chưa có nhân viên"
          description="Thêm nhân viên và lịch rảnh để khách chọn được giờ đặt lịch."
          action={<ButtonLink href="/doi-tac/nhan-vien/moi">Thêm nhân viên</ButtonLink>}
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {caregivers.map((c) => {
            const active = c.status === "ACTIVE";
            // Gom lịch rảnh: "T2–T6 08:00–17:00"
            const byDay = new Map<number, string>();
            for (const a of c.availability) {
              const t = `${hhmm(a.startTime)}–${hhmm(a.endTime)}`;
              byDay.set(a.weekday, byDay.has(a.weekday) ? `${byDay.get(a.weekday)}, ${t}` : t);
            }
            const order = [1, 2, 3, 4, 5, 6, 0];
            const groups: { days: number[]; text: string }[] = [];
            for (const wd of order) {
              const text = byDay.get(wd);
              if (!text) continue;
              const last = groups[groups.length - 1];
              const prevWd = last ? last.days[last.days.length - 1] : -1;
              if (last && last.text === text && order.indexOf(wd) === order.indexOf(prevWd) + 1) last.days.push(wd);
              else groups.push({ days: [wd], text });
            }
            const schedule = groups
              .map((g) => `${g.days.length > 1 ? `${SHORT_DAY[g.days[0]]}–${SHORT_DAY[g.days[g.days.length - 1]]}` : SHORT_DAY[g.days[0]]} ${g.text}`)
              .join(" · ");
            return (
              <li key={c.id} className={`card flex gap-4 ${active ? "" : "opacity-70"}`}>
                <ImageBox src={c.avatarUrl} alt={c.fullName} kind="avatar" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="title">{c.fullName}</h2>
                    {active ? <Pill tone="green">Đang làm</Pill> : <Pill tone="slate">Tạm nghỉ</Pill>}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {GENDER_LABEL[c.gender]}
                    {c.birthYear ? ` · ${new Date().getFullYear() - c.birthYear} tuổi` : ""} · {c.yearsExperience} năm kinh nghiệm
                    {c.phone ? ` · ${formatPhone(c.phone)}` : ""}
                  </p>
                  <RatingInline value={c.ratingAvg} count={c.ratingCount} className="mt-1" />
                  <p className="mt-2 text-sm text-slate-600">
                    <b className="font-medium text-slate-700">Gói:</b>{" "}
                    {c.services.length ? c.services.map((s) => s.service.name).join(", ") : <span className="text-red-600">chưa chọn gói nào</span>}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    <b className="font-medium text-slate-700">Lịch rảnh:</b> {schedule || <span className="text-red-600">chưa có</span>}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    <b className="font-medium text-slate-700">Lịch sắp tới:</b> {c._count.bookings}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/doi-tac/nhan-vien/${c.id}`} className={buttonClass("secondary")}>
                      <Pencil className="h-4 w-4" aria-hidden /> Sửa
                    </Link>
                    <QuickAction action={toggleCaregiverAction} hidden={{ id: c.id }}>
                      {active ? (
                        <>
                          <UserX className="h-4 w-4" aria-hidden /> Cho tạm nghỉ
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-4 w-4" aria-hidden /> Làm lại
                        </>
                      )}
                    </QuickAction>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
