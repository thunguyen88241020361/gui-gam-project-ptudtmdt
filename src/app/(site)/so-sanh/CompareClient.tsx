"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { setCompare, useCompareIds } from "@/components/provider/compare-store";

/** Trang 03 mở không có ?ids= → lấy danh sách đã chọn trong trình duyệt */
export function CompareSync() {
  const ids = useCompareIds();
  const router = useRouter();
  useEffect(() => {
    if (ids.length > 0) router.replace(`/so-sanh?ids=${ids.join(",")}`);
  }, [ids, router]);
  return null;
}

export function RemoveFromCompare({ id, ids, loai }: { id: string; ids: string[]; loai?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Bỏ khỏi so sánh"
      onClick={() => {
        const next = ids.filter((i) => i !== id);
        setCompare(next);
        router.replace(next.length ? `/so-sanh?ids=${next.join(",")}${loai ? `&loai=${loai}` : ""}` : "/so-sanh");
      }}
      className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
    >
      <X className="h-5 w-5" aria-hidden />
    </button>
  );
}
