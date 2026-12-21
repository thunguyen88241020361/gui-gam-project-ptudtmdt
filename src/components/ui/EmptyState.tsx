import type { LucideIcon } from "lucide-react";

/** Trang/khung trống: lời giải thích + nút hành động */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-100">
        <Icon className="h-8 w-8 text-blue-600" aria-hidden />
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900">{title}</h2>
      {description && <p className="mt-2 max-w-md text-slate-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
