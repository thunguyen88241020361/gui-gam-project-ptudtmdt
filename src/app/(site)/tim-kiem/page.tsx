import Link from "next/link";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getProvinces, getAncestorCodes } from "@/lib/address";
import { SORTS, getActiveCategories, parseFilters, searchProviders } from "@/lib/search";
import { getWishlistIds, toProviderCard } from "@/lib/provider-cards";
import { ProviderCard } from "@/components/provider/ProviderCard";
import { CompareBar } from "@/components/provider/CompareToggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { SearchFilters } from "./SearchFilters";
import { SortSelect } from "./SortSelect";

export const metadata = { title: "Tìm dịch vụ chăm sóc" };

type SP = Record<string, string | string[] | undefined>;

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const [user, categories, provinces, result] = await Promise.all([
    getCurrentUser(),
    getActiveCategories(),
    getProvinces(),
    searchProviders(f),
  ]);
  const liked = await getWishlistIds(user?.role === "CUSTOMER" ? user.id : null);

  // Khu vực đang chọn → tách tỉnh / phường để điền lại ô chọn
  let areaProvince = "79";
  let areaWard = "";
  let areaName: string | null = null;
  if (f.area) {
    const unit = await prisma.administrativeUnit.findUnique({ where: { code: f.area } });
    areaName = unit?.name ?? null;
    const chain = await getAncestorCodes(f.area);
    areaProvince = chain[chain.length - 1];
    areaWard = unit?.level === "PROVINCE" ? "" : f.area;
  }
  const category = categories.find((c) => c.slug === f.category);

  const qs = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      const val = Array.isArray(v) ? v[0] : v;
      if (val && !["kvProvince", "kvWard"].includes(k)) next.set(k, val);
    }
    if (f.area) next.set("khu-vuc", f.area);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    return `/tim-kiem?${next}`;
  };

  const activeCount = [f.q, f.area, f.category, f.date, f.minPrice, f.maxPrice, f.rating, f.gender, f.experience, f.insurance || undefined, f.sale || undefined].filter(Boolean).length;

  return (
    <div className="container-page py-6 lg:py-10">
      <nav aria-label="Đường dẫn" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-blue-600">Trang chủ</Link> / <span className="text-slate-700">Tìm kiếm</span>
      </nav>
      <h1 className="h1 mt-1">
        {category ? category.name : "Dịch vụ chăm sóc người lớn tuổi"}
        {areaName && <span className="text-slate-500"> tại {areaName}</span>}
      </h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside>
          <details className="group rounded-2xl border border-slate-200 bg-white lg:open:block" open>
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between px-4 font-semibold text-slate-900 lg:hidden">
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-blue-600" aria-hidden /> Bộ lọc {activeCount > 0 && `(${activeCount})`}
              </span>
            </summary>
            <SearchFilters
              f={f}
              provinces={provinces.map((p) => ({ code: p.code, name: p.name }))}
              categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
              areaProvince={areaProvince}
              areaWard={areaWard}
            />
          </details>
        </aside>

        <section aria-label="Kết quả">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] text-slate-600">
              Tìm thấy <b className="text-slate-900">{result.total}</b> đơn vị phù hợp
            </p>
            <SortSelect value={f.sort ?? "danh-gia"} options={SORTS} />
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Không tìm thấy đơn vị phù hợp"
              description="Bạn thử bỏ bớt bộ lọc, chọn khu vực rộng hơn (cả tỉnh/thành phố) hoặc đổi sang ngày khác nhé."
              action={<ButtonLink href="/tim-kiem" variant="secondary">Xóa tất cả bộ lọc</ButtonLink>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((r) => (
                <ProviderCard key={r.provider.id} p={toProviderCard(r.provider, r.matching)} liked={liked.has(r.provider.id)} />
              ))}
            </div>
          )}

          {result.pageCount > 1 && (
            <nav aria-label="Phân trang" className="mt-8 flex flex-wrap justify-center gap-2">
              {Array.from({ length: result.pageCount }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={qs({ trang: n === 1 ? undefined : String(n) })}
                  aria-current={n === result.page ? "page" : undefined}
                  className={`flex h-11 min-w-11 items-center justify-center rounded-[10px] border px-3 font-semibold ${
                    n === result.page ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-blue-600"
                  }`}
                >
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
      <CompareBar category={f.category} />
    </div>
  );
}
