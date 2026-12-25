import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProvider } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { ServiceForm } from "../ServiceForm";
import { getActiveCategories, getServiceFormValues } from "../data";

export const metadata = { title: "Sửa gói dịch vụ" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { provider } = await requireProvider("/doi-tac/dich-vu");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [initial, categories] = await Promise.all([getServiceFormValues(id, provider.id), getActiveCategories()]);
  if (!initial) notFound();
  return (
    <div className="max-w-4xl">
      <Link href="/doi-tac/dich-vu" className="text-sm font-medium text-blue-600 hover:underline">
        ← Dịch vụ & bảng giá
      </Link>
      <div className="mt-2">
        <PageHeader title="Sửa gói dịch vụ" description="Thay đổi giá chỉ áp dụng cho lịch đặt mới; lịch đặt đã có giữ nguyên giá lúc đặt." />
      </div>
      <ServiceForm initial={initial} categories={categories} />
    </div>
  );
}
