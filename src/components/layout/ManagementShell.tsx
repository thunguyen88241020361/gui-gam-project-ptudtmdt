import { LogOut } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ImageBox } from "@/components/ui/ImageBox";
import { logoutAction } from "@/app/actions/auth";
import { SidebarLinks, type SidebarItem } from "./SidebarLinks";

/**
 * Khung trang quản lý (đối tác, admin): sidebar 264px nền trắng + thanh trên 84px,
 * nội dung padding 32px, nền slate-50. Điện thoại: thanh trên + menu cuộn ngang.
 */
export function ManagementShell({
  roleLabel,
  items,
  user,
  children,
}: {
  roleLabel: string;
  items: SidebarItem[];
  user: { name: string; image: string | null; subtitle?: string };
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[84px] items-center border-b border-slate-200 px-6">
          <Logo subtitle={roleLabel} />
        </div>
        <nav aria-label={`Menu ${roleLabel}`} className="flex-1 overflow-y-auto p-4">
          <SidebarLinks items={items} />
        </nav>
        <form action={logoutAction} className="border-t border-slate-200 p-4">
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" aria-hidden /> Đăng xuất
          </button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="flex h-[60px] items-center justify-between gap-4 px-4 lg:h-[84px] lg:px-8">
            <div className="lg:hidden">
              <Logo subtitle={roleLabel} />
            </div>
            <div className="hidden text-sm text-slate-500 lg:block">Xin chào, {user.name}</div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-[15px] font-semibold text-slate-900">{user.name}</div>
                {user.subtitle && <div className="text-[13px] text-slate-500">{user.subtitle}</div>}
              </div>
              <ImageBox src={user.image} alt="" kind="avatar" className="h-10 w-10 rounded-full" />
              <form action={logoutAction} className="lg:hidden">
                <button type="submit" aria-label="Đăng xuất" className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
                  <LogOut className="h-5 w-5" aria-hidden />
                </button>
              </form>
            </div>
          </div>
          <nav aria-label={`Menu ${roleLabel} (điện thoại)`} className="overflow-x-auto border-t border-slate-200 px-2 py-2 lg:hidden">
            <SidebarLinks items={items} horizontal />
          </nav>
        </header>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
