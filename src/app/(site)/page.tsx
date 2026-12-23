import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, HeartHandshake, Percent, Search, ShieldCheck, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getProvinces } from "@/lib/address";
import { activeServiceWhere, getActiveCategories, visibleProviderWhere } from "@/lib/search";
import { getWishlistIds, toProviderCard } from "@/lib/provider-cards";
import { ProviderCard } from "@/components/provider/ProviderCard";
import { ServiceCard } from "@/components/provider/ServiceCard";
import { CompareBar } from "@/components/provider/CompareToggle";
import { Countdown } from "@/components/ui/Countdown";
import { HomeSearch } from "./HomeSearch";

const serviceCardSelect = {
  id: true, name: true, imageUrl: true, pricingUnit: true, price: true, salePrice: true, saleStartsAt: true,
  saleEndsAt: true, isFlashSale: true, soldCount: true, provider: { select: { id: true, slug: true, name: true } },
} as const;

function Section({ title, subtitle, href, children, extra }: { title: string; subtitle?: string; href?: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <section className="container-page py-7 lg:py-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="h2">{title}</h2>
            {extra}
          </div>
          {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
        </div>
        {href && (
          <Link href={href} className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-blue-600 hover:underline">
            Xem tất cả <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default async function HomePage() {
  const now = new Date();
  const onSaleWhere = { ...activeServiceWhere, salePrice: { not: null }, saleStartsAt: { lte: now }, saleEndsAt: { gt: now } };
  const [user, categories, provinces, flash, onSale, featured, bestSellers] = await Promise.all([
    getCurrentUser(),
    getActiveCategories(),
    getProvinces(),
    prisma.service.findMany({ where: { ...onSaleWhere, isFlashSale: true }, select: serviceCardSelect, orderBy: { saleEndsAt: "asc" }, take: 8 }),
    prisma.service.findMany({ where: { ...onSaleWhere, isFlashSale: false }, select: serviceCardSelect, orderBy: { saleEndsAt: "asc" }, take: 8 }),
    prisma.provider.findMany({
      where: visibleProviderWhere,
      include: { services: { where: { status: "ACTIVE", category: { isActive: true } }, include: { category: { select: { name: true } } } } },
      orderBy: [{ ratingAvg: "desc" }, { ratingCount: "desc" }],
      take: 6,
    }),
    prisma.service.findMany({ where: activeServiceWhere, select: serviceCardSelect, orderBy: { soldCount: "desc" }, take: 4 }),
  ]);
  const liked = await getWishlistIds(user?.role === "CUSTOMER" ? user.id : null);
  const flashEnds = flash[0]?.saleEndsAt;

  return (
    <>
      {/* Banner + ô tìm kiếm */}
      <section className="bg-gradient-to-br from-blue-800 to-blue-500 text-white">
        <div className="container-page py-10 lg:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
              <HeartHandshake className="h-4 w-4" aria-hidden /> Trao gửi yêu thương, gắn kết an tâm
            </p>
            <h1 className="mt-4 text-[30px] font-bold leading-[38px] lg:text-[52px] lg:leading-[64px]">
              Chăm sóc Ông, Bà tại nhà — dễ tìm, rõ giá, yên tâm
            </h1>
            <p className="mt-4 text-lg text-blue-100">
              So sánh giá giữa các đơn vị uy tín, xem hồ sơ nhân viên và đánh giá thật, đặt lịch chỉ trong vài phút.
            </p>
          </div>
          <div className="mt-8">
            <HomeSearch
              provinces={provinces.map((p) => ({ code: p.code, name: p.name }))}
              categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px] text-blue-50">
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5" aria-hidden /> Đơn vị đã xác minh</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" aria-hidden /> Thanh toán an toàn qua VNPay</li>
            <li className="flex items-center gap-2"><CalendarCheck className="h-5 w-5" aria-hidden /> Hủy trước 24 giờ hoàn 100%</li>
          </ul>
        </div>
      </section>

      {/* Loại dịch vụ */}
      <section className="container-page pt-7 lg:pt-12">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/tim-kiem?loai=${c.slug}`} className="card flex h-full items-center gap-3 !p-4 hover:border-blue-300">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100">
                  <Search className="h-6 w-6 text-blue-600" aria-hidden />
                </span>
                <span className="text-[15px] font-semibold text-slate-900">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {flash.length > 0 && (
        <Section
          title="Flash sale"
          subtitle="Giá ưu đãi trong thời gian ngắn, số lượng có hạn"
          extra={
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold text-white">
                <Zap className="h-3.5 w-3.5" aria-hidden /> Kết thúc sau
              </span>
              {flashEnds && <Countdown to={flashEnds.toISOString()} />}
            </span>
          }
          href="/tim-kiem?giam-gia=1"
        >
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {flash.map((s) => (
              <ServiceCard key={s.id} s={s} flash />
            ))}
          </div>
        </Section>
      )}

      {onSale.length > 0 && (
        <Section title="Gói đang giảm giá" subtitle="Tiết kiệm hơn cho các gói chăm sóc quen thuộc" href="/tim-kiem?giam-gia=1" extra={<Percent className="h-6 w-6 text-red-600" aria-hidden />}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {onSale.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </Section>
      )}

      <Section title="Đơn vị nổi bật" subtitle="Được gia đình đánh giá cao" href="/tim-kiem">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {featured.map((p) => (
            <ProviderCard key={p.id} p={toProviderCard(p)} liked={liked.has(p.id)} />
          ))}
        </div>
      </Section>

      <Section title="Gói bán chạy" subtitle="Nhiều gia đình lựa chọn nhất" href="/tim-kiem?sap-xep=pho-bien">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          {bestSellers.map((s) => (
            <ServiceCard key={s.id} s={s} />
          ))}
        </div>
      </Section>

      <section className="container-page pb-12 pt-4">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-blue-50 p-6 md:flex-row md:items-center lg:p-10">
          <div>
            <h2 className="h2">Bạn là đơn vị cung cấp dịch vụ chăm sóc?</h2>
            <p className="mt-2 text-slate-600">Đăng ký đối tác để tiếp cận thêm nhiều gia đình đang cần hỗ trợ.</p>
          </div>
          <Link href="/dang-ky-doi-tac" className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border-[1.5px] border-blue-600 bg-white px-5 font-semibold text-blue-600 hover:bg-blue-50">
            Trở thành đối tác <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
      <CompareBar />
    </>
  );
}
