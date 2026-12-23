import { Heart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { visibleProviderWhere } from "@/lib/search";
import { toProviderCard } from "@/lib/provider-cards";
import { PageBand } from "@/components/ui/PageBand";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { ProviderCard } from "@/components/provider/ProviderCard";
import { CompareBar } from "@/components/provider/CompareToggle";

export const metadata = { title: "Yêu thích" };

export default async function WishlistPage() {
  const user = await requireRole("CUSTOMER", "/tai-khoan/yeu-thich");
  const rows = await prisma.wishlist.findMany({
    where: { customerId: user.id, provider: visibleProviderWhere },
    orderBy: { createdAt: "desc" },
    include: {
      provider: {
        include: { services: { where: { status: "ACTIVE", category: { isActive: true } }, include: { category: { select: { name: true } } } } },
      },
    },
  });
  return (
    <>
      <PageBand title="Đơn vị yêu thích" crumbs={[{ label: "Tài khoản" }, { label: "Yêu thích" }]} />
      <div className="container-page py-6 lg:py-8">
        {rows.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Chưa có đơn vị yêu thích"
            description="Bấm ♡ trên thẻ đơn vị để lưu lại, lần sau đặt lịch nhanh hơn."
            action={<ButtonLink href="/tim-kiem">Tìm dịch vụ chăm sóc</ButtonLink>}
          />
        ) : (
          <>
            <p className="text-slate-600">Bạn đã lưu {rows.length} đơn vị.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((r) => (
                <ProviderCard key={r.providerId} p={toProviderCard(r.provider)} liked />
              ))}
            </div>
          </>
        )}
      </div>
      <CompareBar />
    </>
  );
}
