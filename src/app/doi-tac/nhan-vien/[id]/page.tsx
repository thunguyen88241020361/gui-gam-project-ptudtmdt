import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProvider } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { CaregiverForm } from "../CaregiverForm";
import { getCaregiverFormValues, getProviderServices } from "../data";

export const metadata = { title: "Sửa thông tin nhân viên" };

export default async function EditCaregiverPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { provider } = await requireProvider("/doi-tac/nhan-vien");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [initial, services] = await Promise.all([getCaregiverFormValues(id, provider.id), getProviderServices(provider.id)]);
  if (!initial) notFound();
  return (
    <div className="max-w-4xl">
      <Link href="/doi-tac/nhan-vien" className="text-sm font-medium text-blue-600 hover:underline">
        ← Nhân viên chăm sóc
      </Link>
      <div className="mt-2">
        <PageHeader
          title={initial.fullName}
          description="Đổi lịch rảnh không ảnh hưởng tới lịch đặt đã có; chỉ áp dụng cho lịch đặt mới."
        />
      </div>
      <CaregiverForm initial={initial} services={services} />
    </div>
  );
}
