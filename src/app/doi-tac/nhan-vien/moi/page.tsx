import Link from "next/link";
import { requireProvider } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { CaregiverForm } from "../CaregiverForm";
import { EMPTY_CAREGIVER, getProviderServices } from "../data";

export const metadata = { title: "Thêm nhân viên" };

export default async function NewCaregiverPage() {
  const { provider } = await requireProvider("/doi-tac/nhan-vien/moi");
  const services = await getProviderServices(provider.id);
  return (
    <div className="max-w-4xl">
      <Link href="/doi-tac/nhan-vien" className="text-sm font-medium text-blue-600 hover:underline">
        ← Nhân viên chăm sóc
      </Link>
      <div className="mt-2">
        <PageHeader title="Thêm nhân viên" />
      </div>
      <CaregiverForm initial={EMPTY_CAREGIVER} services={services} />
    </div>
  );
}
