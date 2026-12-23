import Link from "next/link";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { ImageBox } from "@/components/ui/ImageBox";
import { RatingInline } from "@/components/ui/Stars";
import { PriceTag } from "@/components/ui/PriceTag";
import { WishlistButton } from "./WishlistButton";
import { CompareToggle } from "./CompareToggle";
import type { PriceableService } from "@/lib/pricing";

export type ProviderCardData = {
  id: string;
  slug: string | null;
  name: string;
  coverImageUrl: string | null;
  description: string | null;
  ratingAvg: unknown;
  ratingCount: number;
  completedBookingCount: number;
  hasInsurance: boolean;
  categories: string[];
  cheapest: PriceableService & { pricingUnit: string };
  onSale: boolean;
};

export function providerHref(p: { id: string; slug: string | null }) {
  return `/nha-cung-cap/${p.slug ?? p.id}`;
}

/** Thẻ đơn vị (trang 01, 02, 21): ảnh, tên, sao, giá từ, nút so sánh, nút yêu thích */
export function ProviderCard({ p, liked, showCompare = true }: { p: ProviderCardData; liked: boolean; showCompare?: boolean }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative">
        <Link href={providerHref(p)} tabIndex={-1} aria-hidden>
          <ImageBox src={p.coverImageUrl} alt={p.name} className="aspect-[16/9] w-full" />
        </Link>
        <div className="absolute right-3 top-3">
          <WishlistButton providerId={p.id} liked={liked} providerName={p.name} />
        </div>
        {p.onSale && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">Đang giảm giá</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="title">
          <Link href={providerHref(p)} className="hover:text-blue-600">
            {p.name}
          </Link>
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <RatingInline value={p.ratingAvg} count={p.ratingCount} />
          {p.completedBookingCount > 0 && <span className="text-sm text-slate-500">{p.completedBookingCount} lượt hoàn thành</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.categories.slice(0, 3).map((c) => (
            <span key={c} className="tag">
              {c}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[13px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <BadgeCheck className="h-4 w-4 text-green-600" aria-hidden /> Đã xác minh
          </span>
          {p.hasInsurance && (
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-green-600" aria-hidden /> Có bảo hiểm
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <PriceTag service={p.cheapest} unit={p.cheapest.pricingUnit} prefix="Từ" size="sm" />
          {showCompare && <CompareToggle providerId={p.id} />}
        </div>
      </div>
    </article>
  );
}
