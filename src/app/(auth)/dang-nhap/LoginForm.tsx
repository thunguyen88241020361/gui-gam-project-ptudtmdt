"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { loginAction } from "@/app/actions/account";
import { Field, FormMessage, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action] = useActionState(loginAction, null);
  const [show, setShow] = useState(false);
  return (
    <div className="w-full max-w-[440px]">
      <h1 className="h1">Đăng nhập</h1>
      <p className="mt-2 text-slate-600">Một tài khoản cho khách hàng, đối tác và quản trị viên.</p>
      {callbackUrl && (
        <div className="mt-4">
          <FormMessage type="info">Bạn cần đăng nhập để tiếp tục. Đăng nhập xong sẽ quay lại trang đang xem.</FormMessage>
        </div>
      )}
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        {state?.error && <FormMessage>{state.error}</FormMessage>}
        <Field label="Email" htmlFor="email" required>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-600" aria-hidden />
            <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} placeholder="ten@gmail.com" className="pl-11" />
          </div>
        </Field>
        <Field label="Mật khẩu" htmlFor="password" required>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-600" aria-hidden />
            <Input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="pl-11 pr-12" />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-500"
            >
              {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </Field>
        <SubmitButton variant="cta" className="w-full" pendingText="Đang đăng nhập…">
          Đăng nhập
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-[15px] text-slate-600">
        Chưa có tài khoản?{" "}
        <Link href={`/dang-ky${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`} className="font-semibold text-blue-600 hover:underline">
          Đăng ký
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-slate-500">
        Bạn là đơn vị cung cấp dịch vụ?{" "}
        <Link href="/dang-ky-doi-tac" className="font-medium text-blue-600 hover:underline">
          Đăng ký đối tác
        </Link>
      </p>
    </div>
  );
}
