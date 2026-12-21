import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { effectivePrice, isOnSale } from "./pricing";
import { fromVnLocal, removeDiacritics } from "./format";
import { getAncestorCodes, getDescendantCodes } from "./address";
import { getSlots } from "./availability";

// Tìm kiếm, lọc, sắp xếp đơn vị (PROJECT_SPEC 7.1).

/** Đơn vị được hiện trên sàn */
export const visibleProviderWhere: Prisma.ProviderWhereInput = {
  status: "APPROVED",
  owner: { status: "ACTIVE" },
  services: { some: { status: "ACTIVE", category: { isActive: true } } },
};

export const activeServiceWhere: Prisma.ServiceWhereInput = {
  status: "ACTIVE",
  category: { isActive: true },
  provider: visibleProviderWhere,
};

export const SORTS = {
  "danh-gia": "Đánh giá cao nhất",
  "gia-tang": "Giá tăng dần",
  "gia-giam": "Giá giảm dần",
  "pho-bien": "Phổ biến",
  "moi-nhat": "Mới nhất",
} as const;
export type SortKey = keyof typeof SORTS;

export type SearchFilters = {
  q?: string;
  area?: string;
  category?: string; // slug
  date?: string; // YYYY-MM-DD
  time?: string; // HH:mm
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  gender?: string;
  experience?: number;
  insurance?: boolean;
  sale?: boolean;
  sort?: SortKey;
  page?: number;
};

export const PAGE_SIZE = 12;

/** Đọc bộ lọc từ query string của trang 02 */
export function parseFilters(sp: Record<string, string | string[] | undefined>): SearchFilters {
  const s = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  };
  const n = (k: string) => {
    const v = s(k);
    const num = v ? Number(v) : NaN;
    return Number.isFinite(num) ? num : undefined;
  };
  const sort = s("sap-xep");
  return {
    q: s("q"),
    area: s("khu-vuc") ?? s("kvWard") ?? s("kvProvince"),
    category: s("loai"),
    date: s("ngay") && /^\d{4}-\d{2}-\d{2}$/.test(s("ngay")!) ? s("ngay") : undefined,
    time: s("gio") && /^\d{2}:\d{2}$/.test(s("gio")!) ? s("gio") : undefined,
    minPrice: n("gia-tu"),
    maxPrice: n("gia-den"),
    rating: n("sao"),
    gender: s("gioi-tinh"),
    experience: n("kinh-nghiem"),
    insurance: s("bao-hiem") === "1",
    sale: s("giam-gia") === "1",
    sort: sort && sort in SORTS ? (sort as SortKey) : "danh-gia",
    page: Math.max(1, n("trang") ?? 1),
  };
}

const providerSearchInclude = {
  services: {
    where: { status: "ACTIVE", category: { isActive: true } },
    include: { category: { select: { id: true, name: true, slug: true } } },
  },
  caregivers: {
    where: { status: "ACTIVE" },
    select: { id: true, gender: true, yearsExperience: true, services: { select: { serviceId: true } } },
  },
  serviceAreas: { select: { areaCode: true } },
} satisfies Prisma.ProviderInclude;

type ProviderWithAll = Prisma.ProviderGetPayload<{ include: typeof providerSearchInclude }>;

export type SearchResultItem = {
  provider: ProviderWithAll;
  matching: ProviderWithAll["services"];
  cheapest: ProviderWithAll["services"][number];
  minPrice: number;
  onSale: boolean;
};

export async function searchProviders(f: SearchFilters) {
  const now = new Date();
  const providers = await prisma.provider.findMany({ where: visibleProviderWhere, include: providerSearchInclude });

  let areaCodes: Set<string> | null = null;
  if (f.area) {
    const [up, down] = await Promise.all([getAncestorCodes(f.area), getDescendantCodes(f.area)]);
    areaCodes = new Set([...up, ...down]);
  }
  const q = f.q ? removeDiacritics(f.q) : null;

  let results: SearchResultItem[] = [];
  for (const p of providers) {
    // Bộ lọc 3: loại dịch vụ → các gói phù hợp
    let matching = f.category ? p.services.filter((s) => s.category.slug === f.category) : p.services;
    // Bộ lọc 1: từ khóa (tên đơn vị, tên gói, tên loại dịch vụ)
    if (q) {
      const providerHit = removeDiacritics(p.name).includes(q);
      if (!providerHit) {
        matching = matching.filter(
          (s) => removeDiacritics(s.name).includes(q) || removeDiacritics(s.category.name).includes(q),
        );
      }
    }
    if (matching.length === 0) continue;
    // Bộ lọc 2: khu vực
    if (areaCodes && !p.serviceAreas.some((a) => areaCodes!.has(a.areaCode))) continue;
    // Bộ lọc 6, 9
    if (f.rating && Number(p.ratingAvg) < f.rating) continue;
    if (f.insurance && !p.hasInsurance) continue;
    // Bộ lọc 10: đang giảm giá
    if (f.sale) {
      matching = matching.filter((s) => isOnSale(s, now));
      if (matching.length === 0) continue;
    }
    // Bộ lọc 7, 8: nhân viên đúng giới tính / kinh nghiệm, làm được gói phù hợp
    if (f.gender || f.experience) {
      const ids = new Set(matching.map((s) => s.id));
      const ok = p.caregivers.some(
        (c) =>
          (!f.gender || c.gender === f.gender) &&
          (!f.experience || c.yearsExperience >= f.experience) &&
          c.services.some((cs) => ids.has(cs.serviceId)),
      );
      if (!ok) continue;
    }
    // Bộ lọc 5: khoảng giá (giá áp dụng thấp nhất)
    const sorted = [...matching].sort((a, b) => effectivePrice(a, now) - effectivePrice(b, now));
    const minPrice = effectivePrice(sorted[0], now);
    if (f.minPrice != null && minPrice < f.minPrice) continue;
    if (f.maxPrice != null && minPrice > f.maxPrice) continue;

    results.push({ provider: p, matching, cheapest: sorted[0], minPrice, onSale: matching.some((s) => isOnSale(s, now)) });
  }

  // Bộ lọc 4: ngày giờ — có ít nhất 1 nhân viên rảnh (kiểm tra sau cùng vì tốn truy vấn nhất)
  if (f.date) {
    const filtered: SearchResultItem[] = [];
    for (const r of results) {
      let ok = false;
      for (const s of r.matching) {
        const slots = await getSlots({ service: s, caregiverId: null, date: f.date, quantity: s.minQuantity });
        ok = f.time ? slots.some((sl) => sl.time === f.time && sl.available) : slots.some((sl) => sl.available);
        if (ok) break;
      }
      if (ok) filtered.push(r);
    }
    results = filtered;
  }

  const sort = f.sort ?? "danh-gia";
  results.sort((a, b) => {
    switch (sort) {
      case "gia-tang":
        return a.minPrice - b.minPrice;
      case "gia-giam":
        return b.minPrice - a.minPrice;
      case "pho-bien":
        return b.provider.completedBookingCount - a.provider.completedBookingCount;
      case "moi-nhat":
        return b.provider.createdAt.getTime() - a.provider.createdAt.getTime();
      default:
        return Number(b.provider.ratingAvg) - Number(a.provider.ratingAvg) || b.provider.ratingCount - a.provider.ratingCount;
    }
  });

  const page = f.page ?? 1;
  const total = results.length;
  return {
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    items: results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}

/** Kiểm tra ngày đặt hợp lệ để hiển thị (dùng cho ô ngày trên trang chủ) */
export function isValidDateInput(s?: string) {
  if (!s) return false;
  return !Number.isNaN(fromVnLocal(s).getTime());
}

export async function getActiveCategories() {
  return prisma.serviceCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
}
