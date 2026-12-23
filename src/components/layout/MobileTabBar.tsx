"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Home, Search, UserRound } from "lucide-react";

const TABS = [
  { href: "/", label: "Trang chủ", icon: Home, match: (p: string) => p === "/" },
  { href: "/tim-kiem", label: "Tìm kiếm", icon: Search, match: (p: string) => p.startsWith("/tim-kiem") || p.startsWith("/so-sanh") || p.startsWith("/nha-cung-cap") },
  { href: "/tai-khoan/lich-hen", label: "Lịch đặt", icon: CalendarCheck, match: (p: string) => p.startsWith("/tai-khoan/lich-hen") },
  { href: "/tai-khoan/ho-so", label: "Tài khoản", icon: UserRound, match: (p: string) => p.startsWith("/tai-khoan/ho-so") || p.startsWith("/tai-khoan/yeu-thich") },
];

/** Thanh tab dưới đáy trên điện thoại (cao 64px) */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Thanh điều hướng dưới"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid h-16 grid-cols-4">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-blue-600" : "text-slate-500"}`}
              >
                <Icon className="h-[22px] w-[22px]" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
