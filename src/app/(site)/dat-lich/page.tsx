import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { toVnDateInput, formatTime } from "@/lib/format";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { providerHref } from "@/components/provider/ProviderCard";
import { BookingForm, type BookingFormProps } from "./BookingForm";

export const metadata = { title: "Đặt lịch" };

type SP = { goi?: string; "don-vi"?: string; sua?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BookingPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();

  let providerId: string | null = null;
  let defaults: BookingFormProps["defaults"] = {};
  let cartItemId: string | undefined;

  if (sp.sua && UUID.test(sp.sua)) {
    if (user?.role !== "CUSTOMER") redirect(`/dang-nhap?callbackUrl=${encodeURIComponent(`/dat-lich?sua=${sp.sua}`)}`);
    const item = await prisma.cartItem.findFirst({ where: { id: sp.sua, customerId: user.id } });
    if (!item) redirect("/gio-hang");
    providerId = item.providerId;
    cartItemId = item.id;
    defaults = {
      serviceId: item.serviceId,
      caregiverId: item.caregiverId,
      quantity: item.quantity,
      date: toVnDateInput(item.startAt),
      time: formatTime(item.startAt),
    };
  } else if (sp.goi && UUID.test(sp.goi)) {
    const s = await prisma.service.findUnique({ where: { id: sp.goi }, select: { providerId: true } });
    if (!s) notFound();
    providerId = s.providerId;
    defaults = { serviceId: sp.goi };
  } else if (sp["don-vi"] && UUID.test(sp["don-vi"])) {
    providerId = sp["don-vi"];
  } else {
    redirect("/tim-kiem");
  }

  const provider = await prisma.provider.findFirst({
    where: { id: providerId, status: "APPROVED", owner: { status: "ACTIVE" } },
    include: {
      services: {
        where: { status: "ACTIVE", category: { isActive: true } },
        include: { category: { select: { name: true } } },
        orderBy: [{ category: { sortOrder: "asc" } }, { price: "asc" }],
      },
      caregivers: {
        where: { status: "ACTIVE" },
        include: { services: { select: { serviceId: true } } },
        orderBy: [{ ratingAvg: "desc" }, { yearsExperience: "desc" }],
      },
    },
  });
  if (!provider || provider.services.length === 0) notFound();
  const settings = await getSettings();

  return (
    <div className="container-page py-6 pb-40 lg:py-10">
      <BookingStepper current={1} />
      <div className="mt-6">
        <nav aria-label="Đường dẫn" className="text-sm text-slate-500">
          <Link href={providerHref(provider)} className="hover:text-blue-600">{provider.name}</Link> / <span className="text-slate-700">Đặt lịch</span>
        </nav>
        <h1 className="h1 mt-1">{cartItemId ? "Sửa lịch trong giỏ" : "Đặt lịch chăm sóc"}</h1>
      </div>
      <BookingForm
        isLoggedIn={user?.role === "CUSTOMER"}
        cartItemId={cartItemId}
        provider={{ id: provider.id, name: provider.name, cancellationPolicy: provider.cancellationPolicy }}
        services={provider.services.map((s) => ({
          id: s.id, name: s.name, categoryName: s.category.name, pricingUnit: s.pricingUnit, price: s.price, salePrice: s.salePrice,
          saleStartsAt: s.saleStartsAt?.toISOString() ?? null, saleEndsAt: s.saleEndsAt?.toISOString() ?? null,
          durationMinutes: s.durationMinutes, minQuantity: s.minQuantity, maxQuantity: s.maxQuantity, includedFeatures: s.includedFeatures,
        }))}
        caregivers={provider.caregivers.map((c) => ({
          id: c.id, fullName: c.fullName, avatarUrl: c.avatarUrl, gender: c.gender, yearsExperience: c.yearsExperience,
          ratingAvg: Number(c.ratingAvg), ratingCount: c.ratingCount, serviceIds: c.services.map((s) => s.serviceId),
        }))}
        minDate={toVnDateInput(new Date(Date.now() + settings["booking.min_lead_hours"] * 3_600_000))}
        maxDate={toVnDateInput(new Date(Date.now() + settings["booking.max_advance_days"] * 86_400_000))}
        minLeadHours={settings["booking.min_lead_hours"]}
        defaults={defaults}
      />
    </div>
  );
}
