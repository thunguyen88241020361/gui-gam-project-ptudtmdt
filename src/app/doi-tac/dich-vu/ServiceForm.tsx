"use client";

import { useState } from "react";
import { ActionForm, FieldError, FormField, FormSubmit } from "@/components/form/ActionForm";
import { ButtonLink } from "@/components/ui/Button";
import { saveServiceAction } from "@/app/actions/provider";

export type ServiceFormValues = {
  id?: string;
  name: string;
  categoryId: string;
  description: string;
  imageUrl: string;
  includedFeatures: string;
  pricingUnit: string;
  price: string;
  durationMinutes: string;
  minQuantity: string;
  maxQuantity: string;
  salePrice: string;
  saleStart: string;
  saleEnd: string;
  isFlashSale: boolean;
};

const UNITS = [
  { value: "HOUR", label: "Theo giờ" },
  { value: "SESSION", label: "Theo buổi" },
  { value: "VISIT", label: "Theo lượt" },
  { value: "MONTH", label: "Theo tháng" },
];

/** Form thêm/sửa gói dịch vụ (08.3) */
export function ServiceForm({
  initial,
  categories,
}: {
  initial: ServiceFormValues;
  categories: { id: string; name: string }[];
}) {
  const [unit, setUnit] = useState(initial.pricingUnit || "HOUR");
  const [hasSale, setHasSale] = useState(!!initial.salePrice);
  const perSession = unit === "SESSION" || unit === "VISIT";

  return (
    <ActionForm action={saveServiceAction} className="space-y-6">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <section className="card space-y-4">
        <h2 className="h3">Thông tin gói</h2>
        <FormField name="name" label="Tên gói" required defaultValue={initial.name} placeholder="Ví dụ: Chăm sóc tại nhà theo giờ" maxLength={150} />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            name="categoryId"
            label="Loại dịch vụ"
            required
            as="select"
            defaultValue={initial.categoryId}
            options={[{ value: "", label: "Chọn loại dịch vụ" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <FormField name="imageUrl" label="Ảnh gói (đường dẫn)" defaultValue={initial.imageUrl} placeholder="https://…" />
        </div>
        <FormField name="description" label="Mô tả" as="textarea" defaultValue={initial.description} rows={4} placeholder="Gói gồm những gì, phù hợp với ai…" />
        <FormField
          name="includedFeatures"
          label="Dịch vụ kèm theo"
          as="textarea"
          defaultValue={initial.includedFeatures}
          rows={3}
          hint="Mỗi dòng một mục, ví dụ: Hỗ trợ tắm gội. Dùng để so sánh giữa các đơn vị."
        />
      </section>

      <section className="card space-y-4">
        <h2 className="h3">Giá và số lượng</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="f-pricingUnit" className="mb-1.5 block text-sm font-medium text-slate-700">
              Đơn vị tính<span className="ml-0.5 text-red-600">*</span>
            </label>
            <select
              id="f-pricingUnit"
              name="pricingUnit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              {UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
            <FieldError name="pricingUnit" />
          </div>
          <FormField name="price" label="Giá gốc mỗi đơn vị (đồng)" required defaultValue={initial.price} inputMode="numeric" placeholder="180000" />
        </div>
        {perSession ? (
          <FormField
            name="durationMinutes"
            label="Thời lượng mỗi buổi/lượt (phút)"
            required
            type="number"
            min={15}
            defaultValue={initial.durationMinutes}
            className="md:w-1/2"
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              name="minQuantity"
              label={`Số ${unit === "MONTH" ? "tháng" : "giờ"} tối thiểu mỗi lịch`}
              required
              type="number"
              min={1}
              defaultValue={initial.minQuantity || "1"}
            />
            <FormField
              name="maxQuantity"
              label={`Số ${unit === "MONTH" ? "tháng" : "giờ"} tối đa mỗi lịch`}
              type="number"
              min={1}
              defaultValue={initial.maxQuantity}
              hint="Để trống nếu không giới hạn"
            />
          </div>
        )}
      </section>

      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="h3">Giá khuyến mãi</h2>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] font-medium text-slate-700">
            <input type="checkbox" checked={hasSale} onChange={(e) => setHasSale(e.target.checked)} className="h-[18px] w-[18px] accent-blue-600" />
            Có khuyến mãi
          </label>
        </div>
        {hasSale ? (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <FormField name="salePrice" label="Giá khuyến mãi (đồng)" required defaultValue={initial.salePrice} inputMode="numeric" />
              <FormField name="saleStart" label="Bắt đầu" required type="datetime-local" defaultValue={initial.saleStart} />
              <FormField name="saleEnd" label="Kết thúc" required type="datetime-local" defaultValue={initial.saleEnd} />
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] text-slate-700">
              <input type="checkbox" name="isFlashSale" defaultChecked={initial.isFlashSale} className="h-[18px] w-[18px] accent-blue-600" />
              Bật flash sale (hiện ở mục Flash sale trang chủ, có đồng hồ đếm ngược)
            </label>
          </>
        ) : (
          <p className="text-sm text-slate-500">Gói đang bán theo giá gốc. Bật &quot;Có khuyến mãi&quot; để đặt giá giảm theo thời gian.</p>
        )}
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <ButtonLink href="/doi-tac/dich-vu" variant="secondary">
          Hủy
        </ButtonLink>
        <FormSubmit>{initial.id ? "Lưu thay đổi" : "Thêm gói"}</FormSubmit>
      </div>
    </ActionForm>
  );
}
