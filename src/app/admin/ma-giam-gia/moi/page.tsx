import Link from "next/link";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { VoucherForm } from "../VoucherForm";
import { emptyVoucher, getApprovedProviders } from "../data";

export const metadata = { title: "Tạo mã giảm giá" };

export default async function NewVoucherPage() {
  await requireRole("ADMIN", "/admin/ma-giam-gia/moi");
  const providers = await getApprovedProviders();
  return (
    <div className="max-w-4xl">
      <Link href="/admin/ma-giam-gia" className="text-sm font-medium text-blue-600 hover:underline">
        ← Mã giảm giá
      </Link>
      <div className="mt-2">
        <PageHeader title="Tạo mã giảm giá" description="Tiền giảm do sàn chịu, không trừ vào phần đơn vị nhận." />
      </div>
      <VoucherForm initial={emptyVoucher()} providers={providers} />
    </div>
  );
}
