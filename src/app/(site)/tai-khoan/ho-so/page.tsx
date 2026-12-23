import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDateShort } from "@/lib/format";
import { PageBand } from "@/components/ui/PageBand";
import { PasswordForm, ProfileForm } from "./ProfileForms";

export const metadata = { title: "Hồ sơ cá nhân" };

export default async function ProfilePage() {
  const user = await requireRole("CUSTOMER", "/tai-khoan/ho-so");
  const profile = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  return (
    <>
      <PageBand title="Hồ sơ cá nhân" crumbs={[{ label: "Tài khoản" }, { label: "Hồ sơ cá nhân" }]} />
      <div className="container-page grid gap-6 py-6 lg:grid-cols-2 lg:py-8">
        <ProfileForm
          initial={{ fullName: profile.fullName, phone: profile.phone ?? "", avatarUrl: profile.avatarUrl ?? "" }}
          email={profile.email}
          since={formatDateShort(profile.createdAt)}
        />
        <PasswordForm />
      </div>
    </>
  );
}
