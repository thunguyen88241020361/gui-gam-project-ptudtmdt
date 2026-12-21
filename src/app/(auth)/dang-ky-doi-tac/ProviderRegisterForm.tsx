"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerProviderAction } from "@/app/actions/account";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ProviderRegisterForm({
  provinces,
  mode,
  initial = {},
}: {
  provinces: { code: string; name: string }[];
  mode: "new" | "resubmit";
  initial?: Record<string, string>;
}) {
  const [state, action] = useActionState(registerProviderAction, null);
  const err = state?.fieldErrors ?? {};
  const v = { ...initial, ...(state?.values ?? {}) };
  return (
    <div className="w-full max-w-[640px]">
      <h1 className="h1">{mode === "new" ? "Đăng ký đối tác" : "Cập nhật hồ sơ đơn vị"}</h1>
      <p className="mt-2 text-slate-600">
        {mode === "new"
          ? "Đưa dịch vụ chăm sóc của đơn vị bạn tới nhiều gia đình hơn. Hồ sơ được Gửi Gắm xét duyệt trước khi hiển thị trên sàn."
          : "Bổ sung thông tin theo lý do đã nêu, sau đó gửi lại để Gửi Gắm xét duyệt."}
      </p>
      <form action={action} className="mt-6 space-y-6" noValidate>
        {state?.error && <FormMessage>{state.error}</FormMessage>}
        {mode === "new" && (
          <fieldset className="space-y-4">
            <legend className="h3 mb-3">1. Tài khoản đăng nhập</legend>
            <Field label="Họ tên người đại diện" htmlFor="fullName" required error={err.fullName}>
              <Input id="fullName" name="fullName" defaultValue={v.fullName} invalid={!!err.fullName} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email đăng nhập" htmlFor="email" required error={err.email}>
                <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} invalid={!!err.email} />
              </Field>
              <Field label="Số điện thoại" htmlFor="phone" required error={err.phone}>
                <Input id="phone" name="phone" type="tel" inputMode="numeric" defaultValue={v.phone} invalid={!!err.phone} />
              </Field>
              <Field label="Mật khẩu" htmlFor="password" required error={err.password} hint="Ít nhất 8 ký tự">
                <Input id="password" name="password" type="password" autoComplete="new-password" invalid={!!err.password} />
              </Field>
              <Field label="Nhập lại mật khẩu" htmlFor="confirmPassword" required error={err.confirmPassword}>
                <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" invalid={!!err.confirmPassword} />
              </Field>
            </div>
          </fieldset>
        )}
        <fieldset className="space-y-4">
          <legend className="h3 mb-3">{mode === "new" ? "2. Thông tin đơn vị" : "Thông tin đơn vị"}</legend>
          <Field label="Tên đơn vị" htmlFor="providerName" required error={err.providerName}>
            <Input id="providerName" name="providerName" defaultValue={v.providerName} invalid={!!err.providerName} placeholder="Công ty TNHH Chăm sóc …" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Số điện thoại đơn vị" htmlFor="providerPhone" required error={err.providerPhone}>
              <Input id="providerPhone" name="providerPhone" type="tel" inputMode="numeric" defaultValue={v.providerPhone} invalid={!!err.providerPhone} />
            </Field>
            <Field label="Email liên hệ" htmlFor="providerEmail" required error={err.providerEmail}>
              <Input id="providerEmail" name="providerEmail" type="email" defaultValue={v.providerEmail} invalid={!!err.providerEmail} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <Field label="Tỉnh/Thành phố" htmlFor="provinceCode" required error={err.provinceCode}>
              <Select id="provinceCode" name="provinceCode" defaultValue={v.provinceCode ?? "79"} invalid={!!err.provinceCode}>
                <option value="">Chọn tỉnh/thành</option>
                {provinces.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Địa chỉ trụ sở" htmlFor="headOfficeAddress" required error={err.headOfficeAddress}>
              <Input id="headOfficeAddress" name="headOfficeAddress" defaultValue={v.headOfficeAddress} invalid={!!err.headOfficeAddress} placeholder="Số nhà, đường, phường/xã" />
            </Field>
          </div>
          <Field label="Giới thiệu đơn vị" htmlFor="description" error={err.description}>
            <Textarea id="description" name="description" defaultValue={v.description} placeholder="Kinh nghiệm, đội ngũ, chứng chỉ, khu vực phục vụ…" />
          </Field>
          <label className="flex items-center gap-3 text-[15px]">
            <input type="checkbox" name="hasInsurance" defaultChecked={v.hasInsurance === "on"} className="h-[18px] w-[18px] accent-blue-600" />
            Đơn vị có bảo hiểm trách nhiệm cho nhân viên chăm sóc
          </label>
        </fieldset>
        {mode === "new" && (
          <div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="agree" className="mt-0.5 h-[18px] w-[18px] accent-blue-600" />
              <span>
                Tôi đồng ý với{" "}
                <Link href="/dieu-khoan" className="font-medium text-blue-600 hover:underline">
                  điều khoản hợp tác
                </Link>{" "}
                (hoa hồng 10% trên giá trị dịch vụ hoàn thành, đối soát mỗi Thứ Hai).
              </span>
            </label>
            {err.agree && <p className="mt-1 text-[13px] text-red-600">{err.agree}</p>}
          </div>
        )}
        <SubmitButton variant="cta" className="w-full" pendingText="Đang gửi hồ sơ…">
          {mode === "new" ? "Đăng ký đối tác" : "Gửi lại hồ sơ"}
        </SubmitButton>
      </form>
      {mode === "new" && (
        <p className="mt-6 text-center text-[15px] text-slate-600">
          Đã có tài khoản đối tác?{" "}
          <Link href="/dang-nhap" className="font-semibold text-blue-600 hover:underline">
            Đăng nhập
          </Link>
        </p>
      )}
    </div>
  );
}
