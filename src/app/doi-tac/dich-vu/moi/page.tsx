import Link from "next/link";
import { requireProvider } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { ServiceForm } from "../ServiceForm";
import { EMPTY_SERVICE, getActiveCategories } from "../data";

export const metadata = { title: "Thêm gói dịch vụ" };

export default async function NewServicePage() {
  await requireProvider("/doi-tac/dich-vu/moi");
  const categories = await getActiveCategories();
  return (
    <div className="max-w-4xl">
      <Link href="/doi-tac/dich-vu" className="text-sm font-medium text-blue-600 hover:underline">
        ← Dịch vụ & bảng giá
      </Link>
      <div className="mt-2">
        <PageHeader title="Thêm gói dịch vụ" description="Gói mới hiện trên sàn ngay sau khi lưu. Nhớ gán nhân viên làm được gói ở mục Nhân viên chăm sóc." />
      </div>
      <ServiceForm initial={EMPTY_SERVICE} categories={categories} />
    </div>
  );
}
