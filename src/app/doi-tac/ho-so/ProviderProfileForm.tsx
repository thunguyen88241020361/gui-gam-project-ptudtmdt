"use client";

import { useEffect, useState } from "react";
import { MapPin, Plus, X } from "lucide-react";
import { ActionForm, FieldError, FormField, FormSubmit } from "@/components/form/ActionForm";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { updateProviderProfileAction } from "@/app/actions/provider";

type Unit = { code: string; name: string };
export type Area = { code: string; label: string };

export type ProviderProfileValues = {
  name: string;
  phone: string;
  email: string;
  provinceCode: string;
  headOfficeAddress: string;
  description: string;
  logoUrl: string;
  coverImageUrl: string;
  cancellationPolicy: string;
  hasInsurance: boolean;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  areas: Area[];
};

/** Form hồ sơ đơn vị (08.2): thông tin, chính sách hủy, khu vực phục vụ, tài khoản ngân hàng */
export function ProviderProfileForm({ initial, provinces }: { initial: ProviderProfileValues; provinces: Unit[] }) {
  return (
    <ActionForm action={updateProviderProfileAction} className="space-y-6">
      <section className="card space-y-4">
        <h2 className="h3">Thông tin đơn vị</h2>
        <FormField name="name" label="Tên đơn vị" required defaultValue={initial.name} maxLength={150} />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField name="phone" label="Số điện thoại" required defaultValue={initial.phone} inputMode="tel" />
          <FormField name="email" label="Email liên hệ" required type="email" defaultValue={initial.email} />
          <FormField
            name="provinceCode"
            label="Tỉnh/thành phố đặt trụ sở"
            required
            as="select"
            defaultValue={initial.provinceCode}
            options={[{ value: "", label: "Chọn tỉnh/thành phố" }, ...provinces.map((p) => ({ value: p.code, label: p.name }))]}
          />
          <FormField name="headOfficeAddress" label="Địa chỉ trụ sở" required defaultValue={initial.headOfficeAddress} />
          <FormField name="logoUrl" label="Logo (đường dẫn ảnh)" defaultValue={initial.logoUrl} placeholder="https://…" />
          <FormField name="coverImageUrl" label="Ảnh bìa (đường dẫn ảnh)" defaultValue={initial.coverImageUrl} placeholder="https://…" />
        </div>
        <FormField name="description" label="Giới thiệu đơn vị" as="textarea" rows={4} defaultValue={initial.description} />
        <FormField
          name="cancellationPolicy"
          label="Chính sách hủy"
          as="textarea"
          rows={3}
          defaultValue={initial.cancellationPolicy}
          hint="Hiện ở trang chi tiết và trang so sánh. Mức hoàn tiền thực tế theo quy định chung của Gửi Gắm."
        />
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] text-slate-700">
          <input type="checkbox" name="hasInsurance" defaultChecked={initial.hasInsurance} className="h-[18px] w-[18px] accent-blue-600" />
          Đơn vị có bảo hiểm trách nhiệm khi chăm sóc
        </label>
      </section>

      <section className="card">
        <h2 className="h3">Khu vực phục vụ</h2>
        <p className="mt-1 text-sm text-slate-500">Khách ở khu vực đã chọn mới tìm thấy và đặt được dịch vụ của đơn vị.</p>
        <AreaPicker initial={initial.areas} provinces={provinces} />
      </section>

      <section className="card space-y-4">
        <div>
          <h2 className="h3">Tài khoản nhận tiền đối soát</h2>
          <p className="mt-1 text-sm text-slate-500">Gửi Gắm chuyển tiền mỗi tuần vào tài khoản này.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <FormField name="bankName" label="Ngân hàng" defaultValue={initial.bankName} placeholder="Vietcombank" />
          <FormField name="bankAccountNumber" label="Số tài khoản" defaultValue={initial.bankAccountNumber} inputMode="numeric" />
          <FormField name="bankAccountName" label="Tên chủ tài khoản" defaultValue={initial.bankAccountName} placeholder="CONG TY TNHH ..." />
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-slate-200 bg-white/95 px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <FormSubmit>Lưu hồ sơ</FormSubmit>
      </div>
    </ActionForm>
  );
}

function AreaPicker({ initial, provinces }: { initial: Area[]; provinces: Unit[] }) {
  const [areas, setAreas] = useState<Area[]>(initial);
  const [province, setProvince] = useState("");
  const [ward, setWard] = useState("");
  const [wards, setWards] = useState<Unit[]>([]);

  useEffect(() => {
    setWard("");
    if (!province) {
      setWards([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/dia-chi?cha=${province}`)
      .then((r) => r.json())
      .then((rows: Unit[]) => !cancelled && setWards(rows))
      .catch(() => !cancelled && setWards([]));
    return () => {
      cancelled = true;
    };
  }, [province]);

  const add = () => {
    const p = provinces.find((x) => x.code === province);
    if (!p) return;
    const w = wards.find((x) => x.code === ward);
    const area = w ? { code: w.code, label: `${w.name}, ${p.name}` } : { code: p.code, label: `Toàn ${p.name}` };
    setAreas((as) => (as.some((a) => a.code === area.code) ? as : [...as, area]));
    setWard("");
  };

  return (
    <div className="mt-4">
      {areas.map((a) => (
        <input key={a.code} type="hidden" name="areaCodes" value={a.code} />
      ))}
      {areas.length === 0 ? (
        <p className="text-sm text-slate-500">Chưa chọn khu vực nào.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {areas.map((a) => (
            <li key={a.code} className="inline-flex items-center gap-1 rounded-full bg-blue-50 py-1 pl-3 pr-1 text-sm font-medium text-blue-700">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {a.label}
              <button
                type="button"
                onClick={() => setAreas((as) => as.filter((x) => x.code !== a.code))}
                aria-label={`Bỏ ${a.label}`}
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-blue-100"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <FieldError name="areaCodes" />
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <Select aria-label="Tỉnh/thành phố" value={province} onChange={(e) => setProvince(e.target.value)}>
          <option value="">Chọn tỉnh/thành phố</option>
          {provinces.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Phường/xã" value={ward} onChange={(e) => setWard(e.target.value)} disabled={!province}>
          <option value="">Toàn tỉnh/thành phố</option>
          {wards.map((w) => (
            <option key={w.code} value={w.code}>
              {w.name}
            </option>
          ))}
        </Select>
        <Button variant="secondary" onClick={add} disabled={!province}>
          <Plus className="h-4 w-4" aria-hidden /> Thêm khu vực
        </Button>
      </div>
    </div>
  );
}
