import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarCheck, Check, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { activeServiceWhere, visibleProviderWhere } from "@/lib/search";
import { getWishlistIds } from "@/lib/provider-cards";
import { formatDateShort, formatPhone, formatRating } from "@/lib/format";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { ImageBox } from "@/components/ui/ImageBox";
import { RatingInline, StarRow } from "@/components/ui/Stars";
import { PriceTag } from "@/components/ui/PriceTag";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { WishlistButton } from "@/components/provider/WishlistButton";
import { ServiceCard } from "@/components/provider/ServiceCard";
import { CaregiverList } from "./CaregiverList";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadProvider(idOrSlug: string) {
  return prisma.provider.findFirst({
    where: { ...visibleProviderWhere, ...(UUID.test(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug }) },
    include: {
      services: { where: { status: "ACTIVE", category: { isActive: true } }, include: { category: true }, orderBy: [{ category: { sortOrder: "asc" } }, { price: "asc" }] },
      caregivers: {
        where: { status: "ACTIVE" },
        orderBy: [{ ratingAvg: "desc" }, { yearsExperience: "desc" }],
        include: {
          services: { select: { service: { select: { id: true, name: true } } } },
          reviews: { where: { isHidden: false, caregiverRating: { not: null } }, orderBy: { createdAt: "desc" }, take: 3, include: { customer: { select: { fullName: true } } } },
        },
      },
      serviceAreas: { include: { area: true } },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.provider.findFirst({ where: UUID.test(id) ? { id } : { slug: id }, select: { name: true } });
  return { title: p?.name ?? "Nhà cung cấp" };
}

export default async function ProviderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const provider = await loadProvider(id);
  if (!provider) notFound();

  const categoryIds = [...new Set(provider.services.map((s) => s.categoryId))];
  const [user, reviews, ratingGroups, related] = await Promise.all([
    getCurrentUser(),
    prisma.review.findMany({
      where: { providerId: provider.id, isHidden: false },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { customer: { select: { fullName: true } }, booking: { select: { serviceName: true } }, caregiver: { select: { fullName: true } } },
    }),
    prisma.review.groupBy({ by: ["providerRating"], where: { providerId: provider.id, isHidden: false }, _count: { _all: true } }),
    prisma.service.findMany({
      where: { ...activeServiceWhere, categoryId: { in: categoryIds }, providerId: { not: provider.id } },
      orderBy: [{ provider: { ratingAvg: "desc" } }, { soldCount: "desc" }],
      take: 4,
      select: {
        id: true, name: true, imageUrl: true, pricingUnit: true, price: true, salePrice: true, saleStartsAt: true, saleEndsAt: true,
        isFlashSale: true, soldCount: true, provider: { select: { id: true, slug: true, name: true } },
      },
    }),
  ]);
  const liked = (await getWishlistIds(user?.role === "CUSTOMER" ? user.id : null)).has(provider.id);
  const areaNames = provider.serviceAreas.map((a) => a.area.name);
  const dist = [5, 4, 3, 2, 1].map((star) => ({ star, count: ratingGroups.find((g) => g.providerRating === star)?._count._all ?? 0 }));

  return (
    <div className="pb-24 lg:pb-12">
      {/* Đầu trang */}
      <div className="relative">
        <ImageBox src={provider.coverImageUrl} alt={`Ảnh bìa ${provider.name}`} className="h-40 w-full md:h-64" />
      </div>
      <div className="container-page">
        <div className="relative -mt-10 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:-mt-16 md:flex-row md:items-end md:p-6">
          <ImageBox src={provider.logoUrl} alt={`Logo ${provider.name}`} className="h-20 w-20 shrink-0 rounded-2xl border-4 border-white md:h-28 md:w-28" />
          <div className="min-w-0 flex-1">
            <nav aria-label="Đường dẫn" className="text-sm text-slate-500">
              <Link href="/" className="hover:text-blue-600">Trang chủ</Link> / <Link href="/tim-kiem" className="hover:text-blue-600">Tìm kiếm</Link> / <span className="text-slate-700">{provider.name}</span>
            </nav>
            <h1 className="h1 mt-1">{provider.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <RatingInline value={provider.ratingAvg} count={provider.ratingCount} />
              <span className="inline-flex items-center gap-1 text-slate-600"><BadgeCheck className="h-4 w-4 text-green-600" aria-hidden /> Đã xác minh</span>
              {provider.hasInsurance && <span className="inline-flex items-center gap-1 text-slate-600"><ShieldCheck className="h-4 w-4 text-green-600" aria-hidden /> Có bảo hiểm</span>}
              <span className="text-slate-600">{provider.completedBookingCount} lượt hoàn thành</span>
            </div>
          </div>
          <div className="flex gap-2">
            <WishlistButton providerId={provider.id} liked={liked} providerName={provider.name} variant="button" />
            <ButtonLink href={`/dat-lich?don-vi=${provider.id}`} variant="cta" className="hidden md:inline-flex">
              <CalendarCheck className="h-5 w-5" aria-hidden /> Đặt lịch
            </ButtonLink>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            {/* Giới thiệu */}
            <section className="card">
              <h2 className="h3">Giới thiệu</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed">{provider.description ?? "Đơn vị chưa cập nhật phần giới thiệu."}</p>
            </section>

            {/* Gói dịch vụ */}
            <section className="card" id="goi-dich-vu">
              <h2 className="h3">Gói dịch vụ và bảng giá</h2>
              <ul className="mt-4 divide-y divide-slate-200">
                {provider.services.map((s) => (
                  <li key={s.id} id={`goi-${s.id}`} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <span className="tag">{s.category.name}</span>
                      <h3 className="title mt-2">{s.name}</h3>
                      {s.description && <p className="mt-1 text-sm text-slate-600">{s.description}</p>}
                      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                        {s.includedFeatures.map((feat) => (
                          <li key={feat} className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-green-600" aria-hidden />{feat}</li>
                        ))}
                      </ul>
                      <p className="mt-2 inline-flex items-center gap-1 text-[13px] text-slate-500">
                        <Clock className="h-4 w-4" aria-hidden />
                        {s.pricingUnit === "HOUR"
                          ? `Đặt từ ${s.minQuantity}${s.maxQuantity ? `–${s.maxQuantity}` : ""} giờ mỗi lần`
                          : s.pricingUnit === "MONTH"
                            ? `Gói theo tháng, từ ${s.minQuantity} tháng`
                            : `Mỗi ${PRICING_UNIT_LABEL[s.pricingUnit]} ${s.durationMinutes} phút`}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 md:flex-col md:items-end">
                      <PriceTag service={s} unit={s.pricingUnit} />
                      <ButtonLink href={`/dat-lich?goi=${s.id}`} variant="secondary">Đặt gói này</ButtonLink>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Nhân viên */}
            <section className="card">
              <h2 className="h3">Nhân viên chăm sóc ({provider.caregivers.length})</h2>
              <p className="mt-1 text-sm text-slate-600">Bấm vào từng người để xem hồ sơ, kỹ năng và đánh giá.</p>
              <CaregiverList
                caregivers={provider.caregivers.map((c) => ({
                  id: c.id, fullName: c.fullName, avatarUrl: c.avatarUrl, gender: c.gender, birthYear: c.birthYear,
                  yearsExperience: c.yearsExperience, bio: c.bio, skills: c.skills, certificates: c.certificates,
                  ratingAvg: Number(c.ratingAvg), ratingCount: c.ratingCount,
                  services: c.services.map((cs) => cs.service),
                  reviews: c.reviews.map((r) => ({ id: r.id, rating: r.caregiverRating ?? 0, comment: r.caregiverComment, customer: r.customer.fullName, date: formatDateShort(r.createdAt) })),
                }))}
              />
            </section>

            {/* Đánh giá */}
            <section className="card" id="danh-gia">
              <h2 className="h3">Đánh giá từ gia đình</h2>
              <div className="mt-4 grid gap-6 md:grid-cols-[200px_1fr]">
                <div className="text-center md:text-left">
                  <p className="text-5xl font-bold text-slate-900">{formatRating(provider.ratingAvg)}</p>
                  <StarRow value={Number(provider.ratingAvg)} size={20} />
                  <p className="mt-1 text-sm text-slate-500">{provider.ratingCount} đánh giá</p>
                </div>
                <ul className="space-y-1.5">
                  {dist.map((d) => (
                    <li key={d.star} className="flex items-center gap-3 text-sm">
                      <span className="w-10 text-slate-600">{d.star} sao</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <span className="block h-full rounded-full bg-amber-500" style={{ width: `${provider.ratingCount ? (d.count / provider.ratingCount) * 100 : 0}%` }} />
                      </span>
                      <span className="w-6 text-right text-slate-500">{d.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {reviews.length === 0 ? (
                <p className="mt-6 text-slate-500">Chưa có đánh giá nào.</p>
              ) : (
                <ul className="mt-6 divide-y divide-slate-200">
                  {reviews.map((r) => (
                    <li key={r.id} className="py-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{r.customer.fullName}</span>
                        <span className="text-[13px] text-slate-500">{formatDateShort(r.createdAt)}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                        <StarRow value={r.providerRating} size={14} /> · {r.booking.serviceName}
                      </div>
                      {r.providerComment && <p className="mt-2">{r.providerComment}</p>}
                      {r.caregiver && r.caregiverRating && (
                        <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                          <span className="font-medium">Về nhân viên {r.caregiver.fullName}</span> ({r.caregiverRating}★){r.caregiverComment ? `: ${r.caregiverComment}` : ""}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Cột phải */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="card shadow-booking">
              <h2 className="h3">Đặt lịch với {provider.name.split(" - ")[0]}</h2>
              <p className="mt-2 text-sm text-slate-600">Chọn gói, ngày giờ và nhân viên. Thanh toán toàn bộ qua VNPay khi đặt.</p>
              <ButtonLink href={`/dat-lich?don-vi=${provider.id}`} className="mt-4 w-full">
                <CalendarCheck className="h-5 w-5" aria-hidden /> Chọn gói và giờ
              </ButtonLink>
              <hr className="my-4 border-slate-200" />
              <h3 className="font-semibold text-slate-900">Chính sách hủy</h3>
              <p className="mt-1 text-sm">{provider.cancellationPolicy ?? "Hủy trước giờ bắt đầu từ 24 giờ hoàn 100%, muộn hơn hoàn 50%."}</p>
              <p className="mt-2 text-[13px] text-slate-500">Áp dụng chung trên Gửi Gắm: hủy trước ≥ 24 giờ hoàn 100%, muộn hơn hoàn 50%.</p>
              <hr className="my-4 border-slate-200" />
              <h3 className="font-semibold text-slate-900">Khu vực phục vụ</h3>
              <p className="mt-1 flex gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden /> {areaNames.join(", ") || "Đang cập nhật"}</p>
              {provider.phone && (
                <p className="mt-3 flex gap-2 text-sm"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden /> {formatPhone(provider.phone)}</p>
              )}
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="h2">Gói liên quan từ đơn vị khác</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
              {related.map((s) => <ServiceCard key={s.id} s={s} />)}
            </div>
          </section>
        )}
      </div>

      {/* Nút đặt lịch dính đáy trên điện thoại */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-white p-3 md:hidden">
        <Link href={`/dat-lich?don-vi=${provider.id}`} className={buttonClass("cta", "w-full")}>
          <CalendarCheck className="h-5 w-5" aria-hidden /> Đặt lịch
        </Link>
      </div>
    </div>
  );
}
