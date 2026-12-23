import type { ComponentProps } from "react";

// Ô nhập theo DESIGN.md: cao 44px, nhãn 14px Medium phía trên, * đỏ khi bắt buộc,
// lỗi: viền 2px đỏ + chữ đỏ 13px bên dưới.

export const inputClass =
  "w-full min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 disabled:bg-slate-100 disabled:text-slate-500 aria-[invalid=true]:border-2 aria-[invalid=true]:border-red-600";

export function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-[13px] text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-[13px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ invalid, className = "", ...props }: ComponentProps<"input"> & { invalid?: boolean }) {
  return <input aria-invalid={invalid || undefined} className={`${inputClass} ${className}`} {...props} />;
}

export function Select({ invalid, className = "", ...props }: ComponentProps<"select"> & { invalid?: boolean }) {
  return <select aria-invalid={invalid || undefined} className={`${inputClass} pr-8 ${className}`} {...props} />;
}

export function Textarea({ invalid, className = "", ...props }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return <textarea aria-invalid={invalid || undefined} className={`${inputClass} min-h-[96px] ${className}`} {...props} />;
}

/** Thông báo lỗi/thành công chung của form */
export function FormMessage({ type = "error", children }: { type?: "error" | "success" | "info"; children: React.ReactNode }) {
  const cls =
    type === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : type === "success"
        ? "border-green-200 bg-green-50 text-green-700"
        : "border-blue-200 bg-blue-50 text-blue-800";
  return (
    <div role={type === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${cls}`}>
      {children}
    </div>
  );
}
