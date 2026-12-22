import Link from "next/link";
import { ClipboardList, Eye, EyeOff, Pencil, Plus, Zap } from "lucide-react";
import { requireProvider } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/format";
import { isOnSale } from "@/lib/pricing";
import { PRICING_UNIT_LABEL } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage } from "@/components/ui/Field";
import { ImageBox } from "@/components/ui/ImageBox";
import { Pill } from "@/components/ui/Pill";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuickAction } from "@/components/form/ActionForm";
import { toggleServiceAction } from "@/app/actions/provider";

export const metadata = { title: "Dịch vụ & bảng giá" };

export default async function ProviderServicesPage({ searchParams }: { searchParams: Promise<{ "da-luu"?: string }> }) {
  const sp = await searchParams;
  const { provider } = await requireProvider("/doi-tac/dich-vu");
  const services = await prisma.service.findMany({
    where: { providerId: provider.id },
    include: { category: { select: { name: true } }, _count: { select: { caregivers: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
  const now = new Date();

  const saleInfo = (s: (typeof services)[number]) => {
    if (s.salePrice == null || !s.saleStartsAt || !s.saleEndsAt) return null;
    const state = isOnSale(s, now) ? "Đang giảm" : s.saleStartsAt > now ? "Sắp giảm" : "Đã hết khuyến mãi";
    return `${state}: ${formatDateTime(s.saleStartsAt)} – ${formatDateTime(s.saleEndsAt)}`;
  };

  return (
    <div>
      <PageHeader
        title="Dịch vụ & bảng giá"
        description="Quản lý các gói dịch vụ, giá gốc, giá khuyến mãi và flash sale."
        actions={
          <ButtonLink href="/doi-tac/dich-vu/moi">
            <Plus className="h-5 w-5" aria-hidden /> Thêm gói
          </ButtonLink>
        }
      />
      {sp["da-luu"] && (
        <div className="mb-4">
          <FormMessage type="success">{sp["da-luu"] === "them" ? "Đã thêm gói dịch vụ." : "Đã lưu thay đổi."}</FormMessage>
        </div>
      )}

      {services.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Đơn vị chưa có gói dịch vụ nào"
          description="Thêm gói đầu tiên để khách có thể tìm thấy và đặt lịch."
          action={<ButtonLink href="/doi-tac/dich-vu/moi">Thêm gói dịch vụ</ButtonLink>}
        />
      ) : (
        <ul className="space-y-3">
          {services.map((s) => {
            const sale = saleInfo(s);
            const hidden = s.status === "HIDDEN";
            return (
              <li key={s.id} className={`card flex flex-col gap-4 md:flex-row md:items-center ${hidden ? "opacity-70" : ""}`}>
                <ImageBox src={s.imageUrl} alt={s.name} className="h-20 w-full shrink-0 rounded-xl object-cover md:h-20 md:w-28" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag">{s.category.name}</span>
                    {hidden ? <Pill tone="slate">Đang ẩn</Pill> : <Pill tone="green">Đang bán</Pill>}
                    {s.isFlashSale && isOnSale(s, now) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-semibold text-white">
                        <Zap className="h-3 w-3" aria-hidden /> Flash sale
                      </span>
                    )}
                  </div>
                  <h2 className="title mt-1.5">{s.name}</h2>
                  <div className="mt-1">
                    <PriceTag service={s} unit={s.pricingUnit} size="sm" />
                  </div>
                  <p className="mt-1 text-[13px] text-slate-500">
                    {s.pricingUnit === "SESSION" || s.pricingUnit === "VISIT"
                      ? `${s.durationMinutes} phút mỗi ${PRICING_UNIT_LABEL[s.pricingUnit]}`
                      : `${s.minQuantity}${s.maxQuantity ? `–${s.maxQuantity}` : "+"} ${PRICING_UNIT_LABEL[s.pricingUnit]} mỗi lịch`}
                    {" · "}Đã bán {s.soldCount}
                    {" · "}
                    {s._count.caregivers > 0 ? `${s._count.caregivers} nhân viên làm được` : <span className="text-red-600">chưa gán nhân viên</span>}
                    {sale && <> · {sale}</>}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link href={`/doi-tac/dich-vu/${s.id}`} className={buttonClass("secondary")}>
                    <Pencil className="h-4 w-4" aria-hidden /> Sửa
                  </Link>
                  <QuickAction action={toggleServiceAction} hidden={{ id: s.id }} variant="ghost">
                    {hidden ? (
                      <>
                        <Eye className="h-4 w-4" aria-hidden /> Hiện lại
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden /> Ẩn gói
                      </>
                    )}
                  </QuickAction>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
