import Link from "next/link";
import { Zap } from "lucide-react";
import { ImageBox } from "@/components/ui/ImageBox";
import { PriceTag } from "@/components/ui/PriceTag";
import type { PriceableService } from "@/lib/pricing";

export type ServiceCardData = PriceableService & {
  id: string;
  name: string;
  imageUrl: string | null;
  pricingUnit: string;
  isFlashSale: boolean;
  soldCount: number;
  provider: { id: string; slug: string | null; name: string };
};

/** Thẻ gói có giá giảm: giá gốc gạch ngang, giá giảm, nhãn % giảm, nhãn flash sale */
export function ServiceCard({ s, flash = false }: { s: ServiceCardData; flash?: boolean }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative">
        <ImageBox src={s.imageUrl} alt={s.name} className="aspect-[4/3] w-full" />
        {flash && s.isFlashSale && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white">
            <Zap className="h-3.5 w-3.5" aria-hidden /> Flash sale
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[13px] text-slate-500">{s.provider.name}</p>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900">{s.name}</h3>
        <div className="mt-auto pt-3">
          <PriceTag service={s} unit={s.pricingUnit} size="sm" />
          {s.soldCount > 0 && <p className="mt-1 text-[13px] text-slate-500">Đã đặt {s.soldCount} lần</p>}
          <Link
            href={`/dat-lich?goi=${s.id}`}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-[10px] border-[1.5px] border-blue-600 text-[15px] font-semibold text-blue-600 hover:bg-blue-50"
          >
            Đặt lịch
          </Link>
        </div>
      </div>
    </article>
  );
}
