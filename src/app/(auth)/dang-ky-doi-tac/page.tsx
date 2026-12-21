import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, XCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getProvinces } from "@/lib/address";
import { formatDateTime } from "@/lib/format";
import { HOME_BY_ROLE, SUPPORT_EMAIL } from "@/lib/constants";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { logoutAction } from "@/app/actions/auth";
import { ProviderRegisterForm } from "./ProviderRegisterForm";

export const metadata = { title: "Đăng ký đối tác" };

export default async function ProviderRegisterPage({ searchParams }: { searchParams: Promise<{ sua?: string }> }) {
  const { sua } = await searchParams;
  const user = await getCurrentUser();
  const provinces = (await getProvinces()).map((p) => ({ code: p.code, name: p.name }));

  if (!user) return <ProviderRegisterForm provinces={provinces} mode="new" />;

  if (user.role !== "PROVIDER") {
    return (
      <div className="w-full max-w-[480px] text-center">
        <h1 className="h1">Đăng ký đối tác</h1>
        <p className="mt-3 text-slate-600">
          Bạn đang đăng nhập bằng tài khoản {user.role === "ADMIN" ? "quản trị" : "khách hàng"} ({user.email}). Vui lòng đăng xuất để đăng ký tài khoản đối tác mới.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink href={HOME_BY_ROLE[user.role]} variant="secondary">
            Quay lại
          </ButtonLink>
          <form action={logoutAction}>
            <button type="submit" className={buttonClass("primary")}>
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    );
  }

  const provider = await prisma.provider.findUnique({ where: { ownerUserId: user.id } });
  if (!provider) return <ProviderRegisterForm provinces={provinces} mode="new" />;
  if (provider.status === "APPROVED") redirect(HOME_BY_ROLE.PROVIDER);

  if (provider.status === "REJECTED" && sua) {
    return (
      <ProviderRegisterForm
        provinces={provinces}
        mode="resubmit"
        initial={{
          providerName: provider.name,
          providerPhone: provider.phone ?? "",
          providerEmail: provider.email ?? "",
          provinceCode: provider.provinceCode ?? "",
          headOfficeAddress: provider.headOfficeAddress ?? "",
          description: provider.description ?? "",
          hasInsurance: provider.hasInsurance ? "on" : "",
        }}
      />
    );
  }

  const pending = provider.status === "PENDING";
  return (
    <div className="w-full max-w-[520px] text-center">
      <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl ${pending ? "bg-amber-100" : "bg-red-100"}`}>
        {pending ? <Clock className="h-10 w-10 text-amber-600" aria-hidden /> : <XCircle className="h-10 w-10 text-red-600" aria-hidden />}
      </div>
      <h1 className="h1 mt-6">{pending ? "Hồ sơ đang chờ duyệt" : "Hồ sơ chưa được duyệt"}</h1>
      <p className="mt-3 text-slate-600">
        {pending
          ? `Cảm ơn ${provider.name} đã đăng ký. Gửi Gắm sẽ xem xét hồ sơ trong 1–2 ngày làm việc. Sau khi được duyệt, bạn đăng nhập lại để quản lý dịch vụ, nhân viên và lịch đặt.`
          : "Rất tiếc, hồ sơ của đơn vị chưa đáp ứng yêu cầu. Bạn vui lòng xem lý do, cập nhật thông tin rồi gửi lại."}
      </p>
      <div className="card mt-6 text-left">
        <dl className="space-y-2 text-[15px]">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Đơn vị</dt>
            <dd className="font-medium text-slate-900">{provider.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Ngày gửi</dt>
            <dd className="text-slate-900">{formatDateTime(provider.updatedAt)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Trạng thái</dt>
            <dd>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pending ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                {pending ? "Chờ duyệt" : "Bị từ chối"}
              </span>
            </dd>
          </div>
          {!pending && provider.rejectionReason && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              <span className="font-semibold">Lý do: </span>
              {provider.rejectionReason}
            </div>
          )}
        </dl>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <form action={logoutAction}>
          <button type="submit" className={buttonClass("secondary")}>
            Đăng xuất
          </button>
        </form>
        {!pending && <ButtonLink href="/dang-ky-doi-tac?sua=1">Cập nhật và gửi lại</ButtonLink>}
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Cần hỗ trợ? Liên hệ{" "}
        <Link href={`mailto:${SUPPORT_EMAIL}`} className="text-blue-600">
          {SUPPORT_EMAIL}
        </Link>
      </p>
    </div>
  );
}
