import Link from "next/link";
import { Search } from "lucide-react";
import { inputClass } from "@/components/ui/Field";
import { buttonClass } from "@/components/ui/Button";

/** Ô tìm kiếm + bộ lọc dạng GET cho trang quản lý (giữ trạng thái trên URL) */
export function FilterBar({
  basePath,
  q,
  placeholder,
  selects = [],
}: {
  basePath: string;
  q?: string;
  placeholder: string;
  selects?: { name: string; label: string; value?: string; options: { value: string; label: string }[] }[];
}) {
  const active = !!q || selects.some((s) => s.value);
  return (
    <form action={basePath} className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-600" aria-hidden />
        <input name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} className={`${inputClass} pl-11`} />
      </div>
      {selects.map((s) => (
        <select key={s.name} name={s.name} defaultValue={s.value ?? ""} aria-label={s.label} className={`${inputClass} pr-8 md:w-56`}>
          {s.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
      <div className="flex gap-2">
        <button type="submit" className={buttonClass("primary")}>
          Lọc
        </button>
        {active && (
          <Link href={basePath} className={buttonClass("ghost")}>
            Xóa lọc
          </Link>
        )}
      </div>
    </form>
  );
}

/** Bảng quản lý: cuộn ngang trên điện thoại, tiêu đề cột 13px viết hoa (DESIGN.md) */
export function DataTable({ head, children, minWidth = 760 }: { head: React.ReactNode[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-left text-[15px]" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-slate-200 text-[13px] font-semibold uppercase text-slate-500">
            {head.map((h, i) => (
              <th key={i} className="whitespace-nowrap px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:last-child]:border-0 [&>tr]:border-b [&>tr]:border-slate-200 [&_td]:h-16 [&_td]:px-4 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}
