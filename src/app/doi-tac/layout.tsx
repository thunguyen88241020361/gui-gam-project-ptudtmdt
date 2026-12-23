import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ManagementShell } from "@/components/layout/ManagementShell";
import type { SidebarItem } from "@/components/layout/SidebarLinks";

export default async function ProviderLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("PROVIDER", "/doi-tac/lich-dat");
  const provider = await prisma.provider.findUnique({ where: { ownerUserId: user.id } });
  // Đơn vị chưa được duyệt chỉ xem được trạng thái chờ duyệt / bị từ chối
  if (!provider || provider.status !== "APPROVED") redirect("/dang-ky-doi-tac");
  const pending = await prisma.booking.count({ where: { providerId: provider.id, status: "PENDING" } });

  const items: SidebarItem[] = [
    { href: "/doi-tac/lich-dat", label: "Quản lý lịch đặt", icon: "calendar", badge: pending },
    { href: "/doi-tac/dich-vu", label: "Dịch vụ & bảng giá", icon: "list" },
    { href: "/doi-tac/nhan-vien", label: "Nhân viên chăm sóc", icon: "users" },
    { href: "/doi-tac/ho-so", label: "Hồ sơ đơn vị", icon: "building" },
    { href: "/doi-tac/doi-soat", label: "Đối soát", icon: "receipt" },
  ];
  return (
    <ManagementShell roleLabel="Đối tác" items={items} user={{ name: user.name, image: provider.logoUrl, subtitle: provider.name }}>
      {children}
    </ManagementShell>
  );
}
