import { prisma } from "@/lib/prisma";
import { toVnDateTimeInput } from "@/lib/format";
import type { ServiceFormValues } from "./ServiceForm";

export async function getActiveCategories() {
  return prisma.serviceCategory.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });
}

export const EMPTY_SERVICE: ServiceFormValues = {
  name: "",
  categoryId: "",
  description: "",
  imageUrl: "",
  includedFeatures: "",
  pricingUnit: "HOUR",
  price: "",
  durationMinutes: "",
  minQuantity: "1",
  maxQuantity: "",
  salePrice: "",
  saleStart: "",
  saleEnd: "",
  isFlashSale: false,
};

export async function getServiceFormValues(id: string, providerId: string): Promise<ServiceFormValues | null> {
  const s = await prisma.service.findFirst({ where: { id, providerId } });
  if (!s) return null;
  return {
    id: s.id,
    name: s.name,
    categoryId: s.categoryId,
    description: s.description ?? "",
    imageUrl: s.imageUrl ?? "",
    includedFeatures: s.includedFeatures.join("\n"),
    pricingUnit: s.pricingUnit,
    price: String(s.price),
    durationMinutes: s.durationMinutes ? String(s.durationMinutes) : "",
    minQuantity: String(s.minQuantity),
    maxQuantity: s.maxQuantity ? String(s.maxQuantity) : "",
    salePrice: s.salePrice != null ? String(s.salePrice) : "",
    saleStart: toVnDateTimeInput(s.saleStartsAt),
    saleEnd: toVnDateTimeInput(s.saleEndsAt),
    isFlashSale: s.isFlashSale,
  };
}
