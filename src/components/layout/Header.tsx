import Link from "next/link";
import { LogOut, ShoppingCart } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";
import { getCartCount } from "@/lib/cart";
import { HOME_BY_ROLE } from "@/lib/constants";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { MAIN_NAV } from "./nav";
import { AccountMenu, MobileMenu, NavLinks } from "./HeaderClient";

/** Header khách hàng: desktop cao 76px, mobile 60px (logo + giỏ hàng + ☰) */
export async function Header() {
  const user = await getCurrentUser();
  const cartCount = user?.role === "CUSTOMER" ? await getCartCount(user.id) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="container-page flex h-[60px] items-center justify-between gap-4 lg:h-[76px]">
        <Logo />
        <nav aria-label="Điều hướng chính" className="hidden lg:block">
          <NavLinks items={MAIN_NAV} />
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === "CUSTOMER" && (
            <Link
              href="/gio-hang"
              aria-label={`Giỏ hàng (${cartCount} lịch)`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
            >
              <ShoppingCart className="h-6 w-6" aria-hidden />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="hidden items-center gap-2 lg:flex">
              {user.role === "CUSTOMER" ? (
                <AccountMenu name={user.name} image={user.image} />
              ) : (
                <Link href={HOME_BY_ROLE[user.role]} className={buttonClass("secondary")}>
                  Trang quản lý
                </Link>
              )}
              {user.role !== "CUSTOMER" && (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-[15px] font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut className="h-5 w-5" aria-hidden /> Đăng xuất
                </button>
              </form>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/dang-ky-doi-tac" className="px-3 text-[15px] font-medium text-slate-600 hover:text-blue-600">
                Trở thành đối tác
              </Link>
              <Link href="/dang-nhap" className={buttonClass("ghost")}>
                Đăng nhập
              </Link>
              <Link href="/dang-ky" className={buttonClass("primary")}>
                Đăng ký
              </Link>
            </div>
          )}

          <MobileMenu user={user ? { name: user.name, role: user.role } : null} />
        </div>
      </div>
    </header>
  );
}
