"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { checkoutAction } from "@/app/actions/checkout";
import { AreaSelect } from "@/components/ui/AreaSelect";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function CheckoutForm({
  provinces,
  servedAreas,
  defaults,
  total,
  vnpayReady,
  summary,
}: {
  provinces: { code: string; name: string }[];
  servedAreas: string[];
  defaults: { contactName: string; contactPhone: string };
  total: string;
  vnpayReady: boolean;
  summary: React.ReactNode;
}) {
  const [state, action] = useActionState(checkoutAction, null);
  const e = state?.fieldErrors ?? {};
  const v: Record<string, string> = { addrProvince: "79", ...defaults, ...(state?.values ?? {}) };

  return (
    <form action={action} noValidate className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {state?.error && <FormMessage>{state.error}</FormMessage>}
        {Object.keys(e).length > 0 && <FormMessage>Bạn kiểm tra lại các ô được đánh dấu đỏ bên dưới nhé.</FormMessage>}

        <section className="card space-y-4">
          <h2 className="h3">Người được chăm sóc</h2>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <Field label="Họ và tên" htmlFor="recipientName" required error={e.recipientName}>
              <Input id="recipientName" name="recipientName" defaultValue={v.recipientName} invalid={!!e.recipientName} placeholder="Bà Nguyễn Thị Lành" />
            </Field>
            <Field label="Năm sinh" htmlFor="recipientBirthYear" error={e.recipientBirthYear}>
              <Input id="recipientBirthYear" name="recipientBirthYear" type="number" inputMode="numeric" min={1900} max={2026} defaultValue={v.recipientBirthYear} invalid={!!e.recipientBirthYear} placeholder="1945" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Giới tính" htmlFor="recipientGender">
              <Select id="recipientGender" name="recipientGender" defaultValue={v.recipientGender ?? ""}>
                <option value="">Chọn</option>
                <option value="FEMALE">Nữ</option>
                <option value="MALE">Nam</option>
                <option value="OTHER">Khác</option>
              </Select>
            </Field>
            <Field label="Khả năng đi lại" htmlFor="recipientMobilityLevel">
              <Select id="recipientMobilityLevel" name="recipientMobilityLevel" defaultValue={v.recipientMobilityLevel ?? ""}>
                <option value="">Chọn</option>
                <option value="INDEPENDENT">Tự đi lại được</option>
                <option value="ASSISTED">Cần hỗ trợ khi đi lại</option>
                <option value="BEDRIDDEN">Nằm một chỗ</option>
              </Select>
            </Field>
          </div>
          <Field label="Bệnh nền, lưu ý sức khỏe" htmlFor="recipientMedicalNotes" hint="Giúp nhân viên chuẩn bị chu đáo hơn (thuốc đang dùng, dị ứng…)">
            <Textarea id="recipientMedicalNotes" name="recipientMedicalNotes" defaultValue={v.recipientMedicalNotes} />
          </Field>
        </section>

        <section className="card space-y-4">
          <h2 className="h3">Địa chỉ chăm sóc</h2>
          <AreaSelect
            provinces={provinces}
            name="addr"
            defaultProvince={v.addrProvince}
            defaultWard={v.addrWard}
            required
            errors={{ province: e.addrProvince, ward: e.addrWard }}
          />
          <Field label="Số nhà, tên đường" htmlFor="streetAddress" required error={e.streetAddress}>
            <Input id="streetAddress" name="streetAddress" defaultValue={v.streetAddress} invalid={!!e.streetAddress} placeholder="12 Phan Đình Phùng" />
          </Field>
          <p className="text-[13px] text-slate-500">Đơn vị phục vụ: {servedAreas.join(", ") || "đang cập nhật"}.</p>
        </section>

        <section className="card space-y-4">
          <h2 className="h3">Người liên hệ</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Họ và tên" htmlFor="contactName" required error={e.contactName}>
              <Input id="contactName" name="contactName" defaultValue={v.contactName} invalid={!!e.contactName} />
            </Field>
            <Field label="Số điện thoại" htmlFor="contactPhone" required error={e.contactPhone}>
              <Input id="contactPhone" name="contactPhone" type="tel" inputMode="numeric" defaultValue={v.contactPhone} invalid={!!e.contactPhone} />
            </Field>
          </div>
          <Field label="Ghi chú cho đơn vị" htmlFor="customerNote">
            <Textarea id="customerNote" name="customerNote" defaultValue={v.customerNote} placeholder="Ví dụ: gọi trước 15 phút khi tới" />
          </Field>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:-m-2 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:p-2">
        {summary}
        <div className="card">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="agree" defaultChecked={v.agree === "on"} className="mt-0.5 h-[18px] w-[18px] accent-blue-600" />
            <span>
              Tôi đã đọc và đồng ý với{" "}
              <Link href="/chinh-sach-huy-lich" target="_blank" className="font-medium text-blue-600 hover:underline">
                chính sách hủy lịch & hoàn tiền
              </Link>
              .
            </span>
          </label>
          {e.agree && <p className="mt-1 text-[13px] text-red-600">{e.agree}</p>}
          {!vnpayReady && (
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-700">
              Chưa cấu hình khóa VNPay sandbox (VNP_TMN_CODE, VNP_HASH_SECRET trong .env). Đơn vẫn được tạo; khi chạy local có thể giả lập kết quả thanh toán ở bước sau.
            </p>
          )}
          <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-white p-3 lg:static lg:mt-4 lg:border-0 lg:p-0">
            <SubmitButton variant="cta" className="w-full" pendingText="Đang tạo đơn…">
              <ShieldCheck className="h-5 w-5" aria-hidden /> Thanh toán qua VNPay · {total}
            </SubmitButton>
          </div>
        </div>
      </aside>
    </form>
  );
}
