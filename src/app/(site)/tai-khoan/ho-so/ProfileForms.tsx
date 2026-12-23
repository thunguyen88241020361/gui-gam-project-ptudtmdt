"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/app/actions/account";
import { Field, FormMessage, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { ImageBox } from "@/components/ui/ImageBox";

export function ProfileForm({ initial, email, since }: { initial: Record<string, string>; email: string; since: string }) {
  const [state, action] = useActionState(updateProfileAction, null);
  const e = state?.fieldErrors ?? {};
  const v = { ...initial, ...(state?.values ?? {}) };
  return (
    <form action={action} className="card space-y-4" noValidate>
      <h2 className="h3">Thông tin cá nhân</h2>
      <div className="flex items-center gap-4">
        <ImageBox src={v.avatarUrl || null} alt="Ảnh đại diện" kind="avatar" className="h-20 w-20 rounded-full" />
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900">{v.fullName}</p>
          <p>Thành viên từ {since}</p>
        </div>
      </div>
      {state?.success && <FormMessage type="success">{state.success}</FormMessage>}
      <Field label="Email" htmlFor="email" hint="Email dùng để đăng nhập, không thay đổi được">
        <Input id="email" value={email} disabled readOnly />
      </Field>
      <Field label="Họ và tên" htmlFor="fullName" required error={e.fullName}>
        <Input id="fullName" name="fullName" defaultValue={v.fullName} invalid={!!e.fullName} />
      </Field>
      <Field label="Số điện thoại" htmlFor="phone" required error={e.phone}>
        <Input id="phone" name="phone" type="tel" inputMode="numeric" defaultValue={v.phone} invalid={!!e.phone} />
      </Field>
      <Field label="Ảnh đại diện (đường dẫn ảnh)" htmlFor="avatarUrl" error={e.avatarUrl} hint="Dán đường dẫn ảnh bắt đầu bằng https://">
        <Input id="avatarUrl" name="avatarUrl" type="url" defaultValue={v.avatarUrl} invalid={!!e.avatarUrl} placeholder="https://…" />
      </Field>
      <div className="flex justify-end">
        <SubmitButton pendingText="Đang lưu…">Lưu thay đổi</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, null);
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="card space-y-4 self-start" noValidate>
      <h2 className="h3">Đổi mật khẩu</h2>
      {state?.success && <FormMessage type="success">{state.success}</FormMessage>}
      <Field label="Mật khẩu hiện tại" htmlFor="currentPassword" required error={e.currentPassword}>
        <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" invalid={!!e.currentPassword} />
      </Field>
      <Field label="Mật khẩu mới" htmlFor="newPassword" required error={e.newPassword} hint="Ít nhất 8 ký tự">
        <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" invalid={!!e.newPassword} />
      </Field>
      <Field label="Nhập lại mật khẩu mới" htmlFor="confirmPassword" required error={e.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" invalid={!!e.confirmPassword} />
      </Field>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" pendingText="Đang đổi…">Đổi mật khẩu</SubmitButton>
      </div>
    </form>
  );
}
