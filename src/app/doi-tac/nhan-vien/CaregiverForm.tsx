"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ActionForm, FieldError, FormField, FormSubmit } from "@/components/form/ActionForm";
import { Button, ButtonLink } from "@/components/ui/Button";
import { saveCaregiverAction } from "@/app/actions/provider";

export type AvailabilityWindow = { weekday: number; start: string; end: string };

export type CaregiverFormValues = {
  id?: string;
  fullName: string;
  gender: string;
  birthYear: string;
  yearsExperience: string;
  phone: string;
  avatarUrl: string;
  bio: string;
  skills: string;
  certificates: string;
  serviceIds: string[];
  availability: AvailabilityWindow[];
};

// Thứ Hai đứng đầu như lịch thường dùng ở Việt Nam; 0 = Chủ nhật (theo cột weekday)
const DAYS = [
  { wd: 1, label: "Thứ Hai" },
  { wd: 2, label: "Thứ Ba" },
  { wd: 3, label: "Thứ Tư" },
  { wd: 4, label: "Thứ Năm" },
  { wd: 5, label: "Thứ Sáu" },
  { wd: 6, label: "Thứ Bảy" },
  { wd: 0, label: "Chủ nhật" },
];

const timeClass =
  "min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3 text-[15px] focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600";

/** Form thêm/sửa nhân viên chăm sóc + gói làm được + lịch rảnh theo tuần (08.4) */
export function CaregiverForm({
  initial,
  services,
}: {
  initial: CaregiverFormValues;
  services: { id: string; name: string; hidden: boolean }[];
}) {
  const [windows, setWindows] = useState<AvailabilityWindow[]>(initial.availability);

  const update = (i: number, patch: Partial<AvailabilityWindow>) =>
    setWindows((ws) => ws.map((w, j) => (j === i ? { ...w, ...patch } : w)));
  const add = (weekday: number) => setWindows((ws) => [...ws, { weekday, start: "08:00", end: "17:00" }]);
  const remove = (i: number) => setWindows((ws) => ws.filter((_, j) => j !== i));
  const copyMondayToWeekdays = () => {
    const monday = windows.filter((w) => w.weekday === 1);
    if (!monday.length) return;
    setWindows((ws) => [
      ...ws.filter((w) => w.weekday === 1 || w.weekday === 0 || w.weekday === 6),
      ...[2, 3, 4, 5].flatMap((wd) => monday.map((m) => ({ ...m, weekday: wd }))),
    ]);
  };

  return (
    <ActionForm action={saveCaregiverAction} className="space-y-6">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="availability" value={JSON.stringify(windows)} />

      <section className="card space-y-4">
        <h2 className="h3">Thông tin nhân viên</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField name="fullName" label="Họ tên" required defaultValue={initial.fullName} maxLength={120} />
          <FormField
            name="gender"
            label="Giới tính"
            required
            as="select"
            defaultValue={initial.gender}
            options={[
              { value: "", label: "Chọn giới tính" },
              { value: "FEMALE", label: "Nữ" },
              { value: "MALE", label: "Nam" },
              { value: "OTHER", label: "Khác" },
            ]}
          />
          <FormField name="birthYear" label="Năm sinh" type="number" defaultValue={initial.birthYear} placeholder="1985" />
          <FormField name="yearsExperience" label="Số năm kinh nghiệm" required type="number" min={0} defaultValue={initial.yearsExperience || "0"} />
          <FormField
            name="phone"
            label="Số điện thoại"
            defaultValue={initial.phone}
            inputMode="tel"
            hint="Chỉ hiện cho khách có lịch đặt đã xác nhận với nhân viên này"
          />
          <FormField name="avatarUrl" label="Ảnh đại diện (đường dẫn)" defaultValue={initial.avatarUrl} placeholder="https://…" />
        </div>
        <FormField name="bio" label="Giới thiệu" as="textarea" defaultValue={initial.bio} rows={3} />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField name="skills" label="Kỹ năng" as="textarea" defaultValue={initial.skills} rows={3} hint="Mỗi dòng một kỹ năng" />
          <FormField name="certificates" label="Chứng chỉ" as="textarea" defaultValue={initial.certificates} rows={3} hint="Mỗi dòng một chứng chỉ" />
        </div>
      </section>

      <section className="card">
        <h2 className="h3">Gói làm được</h2>
        <p className="mt-1 text-sm text-slate-500">Nhân viên chỉ được phân công cho các gói đã chọn.</p>
        {services.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">Đơn vị chưa có gói dịch vụ nào.</p>
        ) : (
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {services.map((s) => (
              <label key={s.id} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
                <input type="checkbox" name="serviceIds" value={s.id} defaultChecked={initial.serviceIds.includes(s.id)} className="h-[18px] w-[18px] accent-blue-600" />
                <span className="text-[15px] text-slate-700">
                  {s.name}
                  {s.hidden && <span className="text-slate-400"> (đang ẩn)</span>}
                </span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="h3">Lịch rảnh theo tuần</h2>
            <p className="mt-1 text-sm text-slate-500">Khách chỉ đặt được giờ nằm trọn trong khung rảnh (gói theo tháng không áp dụng).</p>
          </div>
          <Button variant="ghost" onClick={copyMondayToWeekdays} disabled={!windows.some((w) => w.weekday === 1)}>
            Áp dụng giờ Thứ Hai cho T3–T6
          </Button>
        </div>
        <FieldError name="availability" />
        <div className="mt-4 divide-y divide-slate-200">
          {DAYS.map((d) => {
            const rows = windows.map((w, i) => ({ w, i })).filter((r) => r.w.weekday === d.wd);
            return (
              <div key={d.wd} className="flex flex-col gap-2 py-3 md:flex-row md:items-start">
                <div className="w-28 shrink-0 pt-2.5 font-semibold text-slate-900">{d.label}</div>
                <div className="flex-1 space-y-2">
                  {rows.length === 0 && <p className="pt-2.5 text-sm text-slate-400">Nghỉ</p>}
                  {rows.map(({ w, i }) => (
                    <div key={i} className="flex flex-wrap items-center gap-2">
                      <input type="time" aria-label={`${d.label} từ`} value={w.start} step={1800} onChange={(e) => update(i, { start: e.target.value })} className={timeClass} />
                      <span className="text-slate-500">–</span>
                      <input type="time" aria-label={`${d.label} đến`} value={w.end} step={1800} onChange={(e) => update(i, { end: e.target.value })} className={timeClass} />
                      <button
                        type="button"
                        onClick={() => remove(i)}
                        aria-label={`Xóa khung giờ ${d.label}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden />
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" onClick={() => add(d.wd)} className="self-start">
                  <Plus className="h-4 w-4" aria-hidden /> Thêm giờ
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <ButtonLink href="/doi-tac/nhan-vien" variant="secondary">
          Hủy
        </ButtonLink>
        <FormSubmit>{initial.id ? "Lưu thay đổi" : "Thêm nhân viên"}</FormSubmit>
      </div>
    </ActionForm>
  );
}
