import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { VoucherForm } from "../VoucherForm";
import { getApprovedProviders, getVoucherFormValues } from "../data";

export const metadata = { title: "Sửa mã giảm giá" };

export default async function EditVoucherPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("ADMIN", "/admin/ma-giam-gia");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [initial, providers] = await Promise.all([getVoucherFormValues(id), getApprovedProviders()]);
  if (!initial) notFound();
  return (
    <div className="max-w-4xl">
      <Link href="/admin/ma-giam-gia" className="text-sm font-medium text-blue-600 hover:underline">
        ← Mã giảm giá
      </Link>
      <div className="mt-2">
        <PageHeader title={`Sửa mã ${initial.code}`} description="Thay đổi chỉ áp dụng cho các đơn tạo sau khi lưu." />
      </div>
      <VoucherForm initial={initial} providers={providers} />
    </div>
  );
}
