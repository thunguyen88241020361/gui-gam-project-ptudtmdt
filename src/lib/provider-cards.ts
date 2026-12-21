import type { ProviderCardData } from "@/components/provider/ProviderCard";
import { effectivePrice, isOnSale, type PriceableService } from "./pricing";
import { prisma } from "./prisma";

type ProviderWithServices = {
  id: string;
  slug: string | null;
  name: string;
  coverImageUrl: string | null;
  description: string | null;
  ratingAvg: unknown;
  ratingCount: number;
  completedBookingCount: number;
  hasInsurance: boolean;
  services: (PriceableService & { pricingUnit: string; category: { name: string } })[];
};

/** Chuyển dữ liệu đơn vị + gói sang dữ liệu thẻ đơn vị */
export function toProviderCard(p: ProviderWithServices, matching = p.services): ProviderCardData {
  const now = new Date();
  const cheapest = [...matching].sort((a, b) => effectivePrice(a, now) - effectivePrice(b, now))[0];
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    coverImageUrl: p.coverImageUrl,
    description: p.description,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    completedBookingCount: p.completedBookingCount,
    hasInsurance: p.hasInsurance,
    categories: [...new Set(p.services.map((s) => s.category.name))],
    cheapest,
    onSale: matching.some((s) => isOnSale(s, now)),
  };
}

/** Id các đơn vị khách đã thả tim */
export async function getWishlistIds(customerId?: string | null): Promise<Set<string>> {
  if (!customerId) return new Set();
  const rows = await prisma.wishlist.findMany({ where: { customerId }, select: { providerId: true } });
  return new Set(rows.map((r) => r.providerId));
}
