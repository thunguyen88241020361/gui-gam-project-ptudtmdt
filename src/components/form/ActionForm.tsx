"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { ActionResult } from "@/lib/form";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

// Form gọi server action dùng chung cho trang đối tác và admin.
// Gửi bằng onSubmit (không dùng thuộc tính action) để React không xóa dữ liệu đã nhập khi có lỗi.

export type ServerAction = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

type Ctx = { state: ActionResult; pending: boolean };
const FormCtx = createContext<Ctx>({ state: null, pending: false });

export function useFormResult() {
  return useContext(FormCtx);
}

export function ActionForm({
  action,
  children,
  className = "",
  onSuccess,
  showSuccess = true,
  showSummary = true,
}: {
  action: ServerAction;
  children: React.ReactNode;
  className?: string;
  onSuccess?: (state: ActionResult) => void;
  showSuccess?: boolean;
  /** Hiện dòng "Thông tin chưa hợp lệ…" phía trên khi có lỗi theo trường (tắt cho hộp thoại ngắn) */
  showSummary?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const handled = useRef<ActionResult>(null);
  useEffect(() => {
    if (state?.ok && handled.current !== state) {
      handled.current = state;
      onSuccess?.(state);
    }
  }, [state, onSuccess]);

  return (
    <form
      noValidate
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      <FormCtx.Provider value={{ state, pending }}>
        {state?.error && (
          <div className="mb-4">
            <FormMessage>{state.error}</FormMessage>
          </div>
        )}
        {showSummary && state?.fieldErrors && !state.error && Object.keys(state.fieldErrors).length > 0 && (
          <div className="mb-4">
            <FormMessage>Thông tin chưa hợp lệ, bạn xem lại các ô được tô đỏ nhé.</FormMessage>
          </div>
        )}
        {showSuccess && state?.ok && state.message && (
          <div className="mb-4">
            <FormMessage type="success">{state.message}</FormMessage>
          </div>
        )}
        {children}
      </FormCtx.Provider>
    </form>
  );
}

/** Nút gửi form, tự hiện trạng thái đang xử lý */
export function FormSubmit({
  children,
  variant = "primary",
  className = "",
  pendingText = "Đang lưu…",
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormResult();
  return (
    <Button type="submit" variant={variant} className={className} disabled={pending}>
      {pending && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
      {pending ? pendingText : children}
    </Button>
  );
}

/** Ô nhập có nhãn, lấy lỗi theo tên trường từ kết quả server action */
export function FormField({
  name,
  label,
  required,
  hint,
  className,
  as = "input",
  options,
  ...rest
}: {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  as?: "input" | "textarea" | "select";
  options?: { value: string; label: string }[];
  type?: string;
  defaultValue?: string | number;
  placeholder?: string;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  rows?: number;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  maxLength?: number;
}) {
  const { state } = useFormResult();
  const error = state?.fieldErrors?.[name];
  const id = `f-${name}`;
  const common = { id, name, invalid: !!error, "aria-describedby": error ? `${id}-err` : undefined };
  return (
    <Field label={label} htmlFor={id} required={required} error={error} hint={hint} className={className}>
      {as === "textarea" ? (
        <Textarea {...common} defaultValue={rest.defaultValue} placeholder={rest.placeholder} rows={rest.rows} maxLength={rest.maxLength} />
      ) : as === "select" ? (
        <Select {...common} defaultValue={rest.defaultValue}>
          {options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      ) : (
        <Input {...common} {...rest} />
      )}
    </Field>
  );
}

/** Lỗi của 1 trường (dùng cho ô nhập tự dựng) */
export function FieldError({ name }: { name: string }) {
  const { state } = useFormResult();
  const error = state?.fieldErrors?.[name];
  if (!error) return null;
  return (
    <p className="mt-1 text-[13px] text-red-600" role="alert">
      {error}
    </p>
  );
}

export type ConfirmField = {
  name: string;
  label: string;
  as?: "input" | "textarea" | "select";
  type?: string;
  required?: boolean;
  defaultValue?: string | number;
  placeholder?: string;
  hint?: string;
  options?: { value: string; label: string }[];
};

/**
 * Nút mở hộp thoại xác nhận rồi gọi server action (duyệt, từ chối, khóa, hủy, ghi nhận hoàn tiền…).
 * `hidden` là các trường ẩn gửi kèm (ví dụ id); `fields` là các ô nhập trong hộp thoại.
 */
export function ConfirmAction({
  action,
  hidden,
  label,
  icon,
  variant = "secondary",
  title,
  description,
  fields = [],
  confirmLabel,
  confirmVariant = "primary",
  className = "",
  size = "sm",
}: {
  action: ServerAction;
  hidden: Record<string, string>;
  label: string;
  icon?: React.ReactNode;
  variant?: ButtonVariant;
  title: string;
  description?: React.ReactNode;
  fields?: ConfirmField[];
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0); // đổi key để mở lại hộp thoại với form mới
  return (
    <>
      <Button variant={variant} className={className} onClick={() => { setRound((r) => r + 1); setOpen(true); }}>
        {icon}
        {label}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={title} size={size}>
        <ActionForm key={round} action={action} onSuccess={() => setOpen(false)} showSummary={false} className="space-y-4">
          {Object.entries(hidden).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          {description && <div className="text-[15px] text-slate-700">{description}</div>}
          {fields.map((f) => (
            <FormField key={f.name} {...f} />
          ))}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Quay lại
            </Button>
            <FormSubmit variant={confirmVariant} pendingText="Đang xử lý…">
              {confirmLabel}
            </FormSubmit>
          </div>
        </ActionForm>
      </Modal>
    </>
  );
}

/** Nút thao tác nhanh không cần hỏi lại (ẩn/hiện, bật/tắt). Lỗi hiện ngay dưới nút. */
export function QuickAction({
  action,
  hidden,
  children,
  variant = "ghost",
  className = "",
}: {
  action: ServerAction;
  hidden: Record<string, string>;
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="inline-flex flex-col"
    >
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <Button type="submit" variant={variant} className={className} disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {children}
      </Button>
      {state?.error && (
        <span role="alert" className="mt-1 max-w-[240px] text-[13px] text-red-600">
          {state.error}
        </span>
      )}
    </form>
  );
}
