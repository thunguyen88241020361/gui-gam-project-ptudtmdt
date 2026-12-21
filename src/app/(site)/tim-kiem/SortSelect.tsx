"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value, options }: { value: string; options: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      Sắp xếp
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(sp);
          next.set("sap-xep", e.target.value);
          next.delete("trang");
          router.push(`${pathname}?${next}`);
        }}
        className="min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3 text-[15px] text-slate-900"
      >
        {Object.entries(options).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
