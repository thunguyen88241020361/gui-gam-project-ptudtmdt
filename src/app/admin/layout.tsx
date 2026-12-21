import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ManagementShell } from "@/components/layout/ManagementShell";
import type { SidebarItem } from "@/components/layout/SidebarLinks";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("ADMIN", "/admin/duyet-doi-tac");
  const pendingProviders = await prisma.provider.count({ where: { status: "PENDING" } });

  const items: SidebarItem[] = [
    { href: "/admin/tong-quan", label: "Tổng quan", icon: "chart" },
    { href: "/admin/duyet-doi-tac", label: "Duyệt đối tác", icon: "approve", badge: pendingProviders },
    { href: "/admin/doi-tac", label: "Quản lý đối tác", icon: "store" },
    { href: "/admin/khach-hang", label: "Quản lý khách hàng", icon: "user" },
    { href: "/admin/loai-dich-vu", label: "Loại dịch vụ", icon: "tree" },
    { href: "/admin/ma-giam-gia", label: "Mã giảm giá", icon: "voucher" },
    { href: "/admin/don-hang", label: "Đơn và lịch đặt", icon: "checklist" },
    { href: "/admin/doi-soat", label: "Đối soát", icon: "bank" },
  ];
  return (
    <ManagementShell roleLabel="Quản trị" items={items} user={{ name: user.name, image: user.image, subtitle: "Admin" }}>
      {children}
    </ManagementShell>
  );
}
