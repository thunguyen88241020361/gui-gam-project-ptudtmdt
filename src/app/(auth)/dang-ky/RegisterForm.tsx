"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerCustomerAction } from "@/app/actions/account";
import { Field, FormMessage, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action] = useActionState(registerCustomerAction, null);
  const err = state?.fieldErrors ?? {};
  const v = state?.values ?? {};
  return (
    <div className="w-full max-w-[480px]">
      <h1 className="h1">Tạo tài khoản</h1>
      <p className="mt-2 text-slate-600">Đăng ký để đặt lịch chăm sóc cho người thân và theo dõi lịch hẹn.</p>
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        {state?.error && <FormMessage>{state.error}</FormMessage>}
        <Field label="Họ và tên" htmlFor="fullName" required error={err.fullName}>
          <Input id="fullName" name="fullName" autoComplete="name" defaultValue={v.fullName} invalid={!!err.fullName} placeholder="Nguyễn Văn An" />
        </Field>
        <Field label="Email" htmlFor="email" required error={err.email}>
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} invalid={!!err.email} placeholder="ten@gmail.com" />
        </Field>
        <Field label="Số điện thoại" htmlFor="phone" required error={err.phone}>
          <Input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" defaultValue={v.phone} invalid={!!err.phone} placeholder="0901 234 567" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mật khẩu" htmlFor="password" required error={err.password} hint="Ít nhất 8 ký tự">
            <Input id="password" name="password" type="password" autoComplete="new-password" invalid={!!err.password} />
          </Field>
          <Field label="Nhập lại mật khẩu" htmlFor="confirmPassword" required error={err.confirmPassword}>
            <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" invalid={!!err.confirmPassword} />
          </Field>
        </div>
        <div>
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" name="agree" className="mt-0.5 h-[18px] w-[18px] rounded accent-blue-600" />
            <span>
              Tôi đồng ý với{" "}
              <Link href="/dieu-khoan" className="font-medium text-blue-600 hover:underline">
                Điều khoản sử dụng
              </Link>{" "}
              và{" "}
              <Link href="/bao-mat" className="font-medium text-blue-600 hover:underline">
                Chính sách bảo mật
              </Link>
              .
            </span>
          </label>
          {err.agree && <p className="mt-1 text-[13px] text-red-600">{err.agree}</p>}
        </div>
        <SubmitButton variant="cta" className="w-full" pendingText="Đang tạo tài khoản…">
          Đăng ký
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-[15px] text-slate-600">
        Đã có tài khoản?{" "}
        <Link href={`/dang-nhap${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`} className="font-semibold text-blue-600 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
