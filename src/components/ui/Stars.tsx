import { Star } from "lucide-react";
import { formatRating } from "@/lib/format";

/** "★ 4,9 (48 đánh giá)" */
export function RatingInline({ value, count, className = "" }: { value: unknown; count?: number; className?: string }) {
  const n = Number(value ?? 0);
  return (
    <span className={`inline-flex items-center gap-1 text-sm ${className}`}>
      <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden />
      {count === 0 ? (
        <span className="text-slate-500">Chưa có đánh giá</span>
      ) : (
        <>
          <span className="font-semibold text-slate-900">{formatRating(n)}</span>
          {count != null && <span className="text-slate-500">({count} đánh giá)</span>}
        </>
      )}
    </span>
  );
}

/** 5 ngôi sao tĩnh */
export function StarRow({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= Math.round(value) ? "fill-amber-500 text-amber-500" : "fill-slate-200 text-slate-200"}
          aria-hidden
        />
      ))}
    </span>
  );
}
