import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { HOME_BY_ROLE, type Role } from "@/lib/constants";

// Chặn truy cập trang theo vai trò (lớp ngoài). Mỗi trang và server action vẫn tự kiểm tra quyền ở server.
const PROTECTED: { prefix: string; role: Role }[] = [
  { prefix: "/tai-khoan", role: "CUSTOMER" },
  { prefix: "/gio-hang", role: "CUSTOMER" },
  { prefix: "/dat-lich/thanh-toan", role: "CUSTOMER" },
  { prefix: "/doi-tac", role: "PROVIDER" },
  { prefix: "/admin", role: "ADMIN" },
];

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const rule = PROTECTED.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
  if (!rule) return NextResponse.next();

  const user = req.auth?.user;
  if (!user) {
    const url = new URL("/dang-nhap", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }
  if (user.role !== rule.role) {
    return NextResponse.redirect(new URL(HOME_BY_ROLE[user.role] ?? "/", req.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/tai-khoan/:path*", "/gio-hang", "/dat-lich/thanh-toan", "/doi-tac/:path*", "/admin/:path*"],
};
