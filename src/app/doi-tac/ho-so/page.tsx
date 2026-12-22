import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireProvider } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getProvinces } from "@/lib/address";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonClass } from "@/components/ui/Button";
import { ProviderProfileForm, type Area } from "./ProviderProfileForm";

export const metadata = { title: "Hồ sơ đơn vị" };

export default async function ProviderProfilePage() {
  const { provider } = await requireProvider("/doi-tac/ho-so");
  const [provinces, areaRows] = await Promise.all([
    getProvinces(),
    prisma.providerServiceArea.findMany({
      where: { providerId: provider.id },
      include: { area: { select: { name: true, level: true, parent: { select: { name: true } } } } },
    }),
  ]);
  const areas: Area[] = areaRows
    .map((r) => ({
      code: r.areaCode,
      label: r.area.level === "PROVINCE" ? `Toàn ${r.area.name}` : `${r.area.name}${r.area.parent ? `, ${r.area.parent.name}` : ""}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "vi"));

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Hồ sơ đơn vị"
        description="Thông tin này hiện trên trang chi tiết đơn vị mà khách xem."
        actions={
          <Link href={`/nha-cung-cap/${provider.slug ?? provider.id}`} target="_blank" className={buttonClass("ghost")}>
            <ExternalLink className="h-4 w-4" aria-hidden /> Xem trang của đơn vị
          </Link>
        }
      />
      <ProviderProfileForm
        provinces={provinces.map((p) => ({ code: p.code, name: p.name }))}
        initial={{
          name: provider.name,
          phone: provider.phone ?? "",
          email: provider.email ?? "",
          provinceCode: provider.provinceCode ?? "",
          headOfficeAddress: provider.headOfficeAddress ?? "",
          description: provider.description ?? "",
          logoUrl: provider.logoUrl ?? "",
          coverImageUrl: provider.coverImageUrl ?? "",
          cancellationPolicy: provider.cancellationPolicy ?? "",
          hasInsurance: provider.hasInsurance,
          bankName: provider.bankName ?? "",
          bankAccountNumber: provider.bankAccountNumber ?? "",
          bankAccountName: provider.bankAccountName ?? "",
          areas,
        }}
      />
    </div>
  );
}
