"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import { ImageBox } from "@/components/ui/ImageBox";
import { buttonClass } from "@/components/ui/Button";
import { logoutAction } from "@/app/actions/auth";
import { HOME_BY_ROLE, type Role } from "@/lib/constants";
import { ACCOUNT_NAV, MAIN_NAV } from "./nav";

function isActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {items.map((item) => (
        <li key={item.label}>
          <Link
            href={item.href}
            className={`rounded-xl px-3 py-2 text-[15px] font-medium hover:text-blue-600 ${
              isActive(pathname, item.href) && item.label !== "Nhà cung cấp" ? "text-blue-600" : "text-slate-700"
            }`}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Avatar + menu tài khoản: Hồ sơ cá nhân, Lịch hẹn của tôi, Yêu thích, Đăng xuất */
export function AccountMenu({ name, image }: { name: string; image: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex min-h-[44px] items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-slate-100"
      >
        <ImageBox src={image} alt="" kind="avatar" className="h-9 w-9 rounded-full" />
        <span className="max-w-[140px] truncate text-[15px] font-medium text-slate-900">{name}</span>
        <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-booking">
          {ACCOUNT_NAV.map((item) => (
            <Link
              key={item.href}
              role="menuitem"
              href={item.href}
              className="block rounded-xl px-3 py-2.5 text-[15px] text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              {item.label}
            </Link>
          ))}
          <form action={logoutAction} className="mt-1 border-t border-slate-200 pt-1">
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[15px] text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Đăng xuất
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

/** Nút ☰ và menu trượt trên điện thoại */
export function MobileMenu({ user }: { user: { name: string; role: Role } | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  // Đăng xuất/đăng nhập xong thì đóng menu (kể cả khi vẫn ở cùng trang)
  useEffect(() => setOpen(false), [user?.name, user?.role]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mở menu"
        className="flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
      >
        <Menu className="h-6 w-6" aria-hidden />
      </button>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 top-0 flex h-full w-[300px] max-w-[85%] flex-col overflow-y-auto bg-white p-4 shadow-modal">
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-slate-900">{user ? user.name : "Menu"}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng menu"
                className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-slate-100"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <nav className="mt-4 flex flex-col gap-1" aria-label="Menu điện thoại">
              {MAIN_NAV.map((item) => (
                <Link key={item.label} href={item.href} className="rounded-xl px-3 py-3 text-[15px] font-medium hover:bg-blue-50">
                  {item.label}
                </Link>
              ))}
              {user?.role === "CUSTOMER" && (
                <>
                  <hr className="my-2 border-slate-200" />
                  {ACCOUNT_NAV.map((item) => (
                    <Link key={item.href} href={item.href} className="rounded-xl px-3 py-3 text-[15px] hover:bg-blue-50">
                      {item.label}
                    </Link>
                  ))}
                </>
              )}
              {user && user.role !== "CUSTOMER" && (
                <Link href={HOME_BY_ROLE[user.role]} className="rounded-xl px-3 py-3 text-[15px] font-medium text-blue-600">
                  Trang quản lý
                </Link>
              )}
              {user && (
                <form action={logoutAction} className="mt-1 border-t border-slate-200 pt-1">
                  <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-[15px] font-medium text-red-600 hover:bg-red-50">
                    <LogOut className="h-5 w-5" aria-hidden /> Đăng xuất
                  </button>
                </form>
              )}
            </nav>
            {!user && (
              <div className="mt-auto flex flex-col gap-2 pt-4">
                <>
                  <Link href="/dang-nhap" className={buttonClass("secondary", "w-full")}>
                    Đăng nhập
                  </Link>
                  <Link href="/dang-ky" className={buttonClass("primary", "w-full")}>
                    Đăng ký
                  </Link>
                  <Link href="/dang-ky-doi-tac" className="py-2 text-center text-sm font-medium text-slate-600">
                    Trở thành đối tác
                  </Link>
                </>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
