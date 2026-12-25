"use client";

import { useState } from "react";
import { ActionForm, FormField, FormSubmit } from "@/components/form/ActionForm";
import { ButtonLink } from "@/components/ui/Button";
import { saveVoucherAction } from "@/app/actions/admin";

export type VoucherFormValues = {
  id?: string;
  code: string;
  name: string;
  description: string;
  discountType: string;
  discountValue: string;
  maxDiscountAmount: string;
  minOrderAmount: string;
  providerId: string;
  usageLimitTotal: string;
  usageLimitPerUser: string;
  startsAt: string;
  endsAt: string;
  usedCount: number;
};

/** Form thêm/sửa mã giảm giá (07.6). Mã do sàn phát hành và sàn chịu tiền giảm. */
export function VoucherForm({ initial, providers }: { initial: VoucherFormValues; providers: { id: string; name: string }[] }) {
  const [type, setType] = useState(initial.discountType || "PERCENT");
  return (
    <ActionForm action={saveVoucherAction} className="space-y-6">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <section className="card space-y-4">
        <h2 className="h3">Thông tin mã</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            name="code"
            label="Mã"
            required
            defaultValue={initial.code}
            placeholder="TET2027"
            hint={initial.usedCount > 0 ? `Đã dùng ${initial.usedCount} lượt nên không đổi được chữ mã` : "Chữ in hoa không dấu, số, gạch ngang"}
          />
          <FormField name="name" label="Tên chương trình" required defaultValue={initial.name} placeholder="Giảm 10% dịp Tết" />
        </div>
        <FormField name="description" label="Mô tả" as="textarea" rows={2} defaultValue={initial.description} />
      </section>

      <section className="card space-y-4">
        <h2 className="h3">Mức giảm</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="f-discountType" className="mb-1.5 block text-sm font-medium text-slate-700">
              Kiểu giảm<span className="ml-0.5 text-red-600">*</span>
            </label>
            <select
              id="f-discountType"
              name="discountType"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="PERCENT">Theo phần trăm</option>
              <option value="FIXED">Số tiền cố định</option>
            </select>
          </div>
          <FormField
            name="discountValue"
            label={type === "PERCENT" ? "Mức giảm (%)" : "Số tiền giảm (đồng)"}
            required
            defaultValue={initial.discountValue}
            inputMode="decimal"
          />
          {type === "PERCENT" && (
            <FormField name="maxDiscountAmount" label="Giảm tối đa (đồng)" defaultValue={initial.maxDiscountAmount} inputMode="numeric" hint="Để trống nếu không giới hạn" />
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField name="minOrderAmount" label="Đơn tối thiểu (đồng)" defaultValue={initial.minOrderAmount || "0"} inputMode="numeric" hint="Tính trên giá sau khuyến mãi của đơn vị" />
          <FormField
            name="providerId"
            label="Áp dụng cho đơn vị"
            as="select"
            defaultValue={initial.providerId}
            options={[{ value: "", label: "Mọi đơn vị" }, ...providers.map((p) => ({ value: p.id, label: p.name }))]}
          />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="h3">Số lượt và thời hạn</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField name="usageLimitTotal" label="Tổng số lượt" type="number" min={1} defaultValue={initial.usageLimitTotal} hint="Để trống nếu không giới hạn" />
          <FormField name="usageLimitPerUser" label="Số lượt mỗi khách" required type="number" min={1} defaultValue={initial.usageLimitPerUser || "1"} />
          <FormField name="startsAt" label="Bắt đầu" required type="datetime-local" defaultValue={initial.startsAt} />
          <FormField name="endsAt" label="Kết thúc" required type="datetime-local" defaultValue={initial.endsAt} />
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <ButtonLink href="/admin/ma-giam-gia" variant="secondary">
          Hủy
        </ButtonLink>
        <FormSubmit>{initial.id ? "Lưu thay đổi" : "Tạo mã"}</FormSubmit>
      </div>
    </ActionForm>
  );
}
