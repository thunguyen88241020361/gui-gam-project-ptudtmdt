import { formatVND } from "@/lib/format";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { discountPercent, effectivePrice, isOnSale, type PriceableService } from "@/lib/pricing";

/** Giá áp dụng + giá gốc gạch ngang + nhãn % giảm khi đang khuyến mãi */
export function PriceTag({
  service,
  unit,
  size = "md",
  prefix,
}: {
  service: PriceableService;
  unit?: string;
  size?: "sm" | "md";
  prefix?: string;
}) {
  const sale = isOnSale(service);
  const price = effectivePrice(service);
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      {prefix && <span className="text-sm text-slate-500">{prefix}</span>}
      <span className={size === "md" ? "price" : "text-[17px] font-bold text-blue-600"}>
        {formatVND(price)}
        {unit && <span className="text-sm font-medium text-slate-500">/{PRICING_UNIT_LABEL[unit] ?? unit}</span>}
      </span>
      {sale && (
        <>
          <span className="text-sm text-slate-400 line-through">{formatVND(service.price)}</span>
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
            -{discountPercent(service)}%
          </span>
        </>
      )}
    </div>
  );
}
