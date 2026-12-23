import Link from "next/link";
import { Check, GitCompareArrows, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { visibleProviderWhere } from "@/lib/search";
import { effectivePrice, type PriceableService } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { ImageBox } from "@/components/ui/ImageBox";
import { RatingInline } from "@/components/ui/Stars";
import { PriceTag } from "@/components/ui/PriceTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { providerHref } from "@/components/provider/ProviderCard";
import { CompareSync, RemoveFromCompare } from "./CompareClient";

export const metadata = { title: "So sánh giá" };

type Svc = PriceableService & { id: string; name: string; pricingUnit: string; includedFeatures: string[] };

function cheapest(list: Svc[], units: string[]) {
  const now = new Date();
  return list.filter((s) => units.includes(s.pricingUnit)).sort((a, b) => effectivePrice(a, now) - effectivePrice(b, now))[0] ?? null;
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string; loai?: string }> }) {
  const { ids: idsParam, loai } = await searchParams;
  const settings = await getSettings();
  const ids = (idsParam ?? "").split(",").filter(Boolean).slice(0, settings["compare.max_items"]);

  if (ids.length === 0) {
    return (
      <div className="container-page py-10">
        <CompareSync />
        <h1 className="h1">So sánh giá</h1>
        <div className="mt-6">
          <EmptyState
            icon={GitCompareArrows}
            title="Chưa có đơn vị nào để so sánh"
            description={`Ở trang tìm kiếm, bấm "So sánh" trên 2–${settings["compare.max_items"]} đơn vị cùng loại dịch vụ rồi bấm "So sánh ngay".`}
            action={<ButtonLink href="/tim-kiem">Tìm đơn vị để so sánh</ButtonLink>}
          />
        </div>
      </div>
    );
  }

  const providers = await prisma.provider.findMany({
    where: { ...visibleProviderWhere, id: { in: ids.filter((i) => /^[0-9a-f-]{36}$/i.test(i)) } },
    include: { services: { where: { status: "ACTIVE", category: { isActive: true } }, include: { category: true } } },
  });
  const ordered = ids.map((id) => providers.find((p) => p.id === id)).filter((p): p is (typeof providers)[number] => !!p);

  // Loại dịch vụ chung của các đơn vị đã chọn (so sánh bắt buộc cùng một loại)
  const categorySets = ordered.map((p) => new Map(p.services.map((s) => [s.category.slug, s.category])));
  const common = [...(categorySets[0]?.values() ?? [])]
    .filter((c) => categorySets.every((set) => set.has(c.slug)))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const category = common.find((c) => c.slug === loai) ?? common[0];

  const cols = ordered.map((p) => {
    const svcs = category ? p.services.filter((s) => s.categoryId === category.id) : [];
    return {
      p,
      hour: cheapest(svcs, ["HOUR"]),
      session: cheapest(svcs, ["SESSION", "VISIT"]),
      month: cheapest(svcs, ["MONTH"]),
      features: new Set(svcs.flatMap((s) => s.includedFeatures)),
    };
  });
  const hourPrices = cols.map((c) => (c.hour ? effectivePrice(c.hour) : Infinity));
  const minHour = Math.min(...hourPrices);
  const isCheapest = (i: number) => Number.isFinite(minHour) && hourPrices[i] === minHour;
  const allFeatures = [...new Set(cols.flatMap((c) => [...c.features]))];

  const rowLabel = "sticky left-0 z-10 w-40 bg-white px-4 py-4 text-left align-top text-sm font-semibold text-slate-600 md:w-56";
  const cell = (i: number) => `min-w-[200px] px-4 py-4 align-top ${isCheapest(i) ? "bg-green-50" : ""}`;

  const priceCell = (s: Svc | null) => (s ? <><PriceTag service={s} unit={s.pricingUnit} size="sm" /><p className="mt-1 text-[13px] text-slate-500">{s.name}</p></> : <span className="text-slate-400">Không có</span>);

  return (
    <div className="container-page py-6 lg:py-10">
      <nav aria-label="Đường dẫn" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-blue-600">Trang chủ</Link> / <span className="text-slate-700">So sánh giá</span>
      </nav>
      <h1 className="h1 mt-1">So sánh giá</h1>

      {ordered.length < 2 && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">Cần ít nhất 2 đơn vị để so sánh. <Link href="/tim-kiem" className="font-semibold underline">Chọn thêm đơn vị</Link>.</p>
      )}
      {ordered.length >= 2 && !category && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">Các đơn vị đã chọn không có loại dịch vụ chung. Bạn bỏ bớt đơn vị và chọn đơn vị cùng loại dịch vụ nhé.</p>
      )}

      {common.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Loại dịch vụ">
          <span className="text-sm text-slate-600">Loại dịch vụ:</span>
          {common.map((c) => (
            <Link
              key={c.slug}
              role="tab"
              aria-selected={c.slug === category?.slug}
              href={`/so-sanh?ids=${ids.join(",")}&loai=${c.slug}`}
              className={`inline-flex min-h-[40px] items-center rounded-full px-4 text-sm font-semibold ${c.slug === category?.slug ? "bg-blue-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:ring-blue-600"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200">
              <th className={rowLabel} scope="row">Đơn vị</th>
              {cols.map(({ p }, i) => (
                <th key={p.id} scope="col" className={`${cell(i)} text-left font-normal`}>
                  <div className="flex items-start justify-between gap-2">
                    <ImageBox src={p.logoUrl} alt="" className="h-14 w-14 rounded-xl" />
                    <RemoveFromCompare id={p.id} ids={ids} loai={category?.slug} />
                  </div>
                  <Link href={providerHref(p)} className="title mt-2 block hover:text-blue-600">{p.name}</Link>
                  {isCheapest(i) && <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Rẻ nhất theo giờ</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr><th scope="row" className={rowLabel}>Giá theo giờ</th>{cols.map((c, i) => <td key={c.p.id} className={cell(i)}>{priceCell(c.hour)}</td>)}</tr>
            <tr><th scope="row" className={rowLabel}>Giá theo buổi / lượt</th>{cols.map((c, i) => <td key={c.p.id} className={cell(i)}>{priceCell(c.session)}</td>)}</tr>
            <tr><th scope="row" className={rowLabel}>Gói tháng</th>{cols.map((c, i) => <td key={c.p.id} className={cell(i)}>{priceCell(c.month)}</td>)}</tr>
            {allFeatures.map((feat) => (
              <tr key={feat}>
                <th scope="row" className={`${rowLabel} font-normal`}>{feat}</th>
                {cols.map((c, i) => (
                  <td key={c.p.id} className={cell(i)}>
                    {c.features.has(feat) ? <Check className="h-5 w-5 text-green-600" aria-label="Có" /> : <X className="h-5 w-5 text-slate-400" aria-label="Không" />}
                  </td>
                ))}
              </tr>
            ))}
            <tr><th scope="row" className={rowLabel}>Chính sách hủy</th>{cols.map((c, i) => <td key={c.p.id} className={`${cell(i)} text-sm`}>{c.p.cancellationPolicy ?? "Hủy trước 24 giờ hoàn 100%"}</td>)}</tr>
            <tr>
              <th scope="row" className={rowLabel}>Bảo hiểm</th>
              {cols.map((c, i) => (
                <td key={c.p.id} className={cell(i)}>
                  {c.p.hasInsurance ? <span className="inline-flex items-center gap-1 text-sm font-medium text-green-700"><Check className="h-5 w-5" aria-hidden /> Có</span> : <span className="inline-flex items-center gap-1 text-sm text-slate-500"><X className="h-5 w-5" aria-hidden /> Không</span>}
                </td>
              ))}
            </tr>
            <tr><th scope="row" className={rowLabel}>Đánh giá</th>{cols.map((c, i) => <td key={c.p.id} className={cell(i)}><RatingInline value={c.p.ratingAvg} count={c.p.ratingCount} /></td>)}</tr>
            <tr>
              <th scope="row" className={rowLabel}><span className="sr-only">Thao tác</span></th>
              {cols.map((c, i) => (
                <td key={c.p.id} className={cell(i)}>
                  <ButtonLink href={c.hour ? `/dat-lich?goi=${c.hour.id}` : `/dat-lich?don-vi=${c.p.id}`} variant={isCheapest(i) ? "primary" : "secondary"} className="w-full">
                    Đặt lịch
                  </ButtonLink>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-slate-500">Giá hiển thị là giá đang áp dụng; giá gốc gạch ngang khi đơn vị đang giảm giá. Đơn vị có giá theo giờ thấp nhất được tô xanh.</p>
    </div>
  );
}
