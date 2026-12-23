import { redirect } from "next/navigation";
import { auth } from "./auth";
import { prisma } from "./prisma";
import { HOME_BY_ROLE, type Role } from "./constants";

export type SessionUser = { id: string; role: Role; name: string; email: string; image: string | null };

/** Người dùng đang đăng nhập (đã kiểm tra lại trong database: còn tồn tại và không bị khóa). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, fullName: true, email: true, avatarUrl: true, status: true },
  });
  if (!user || user.status !== "ACTIVE") return null;
  return { id: user.id, role: user.role as Role, name: user.fullName, email: user.email, image: user.avatarUrl };
}

/**
 * Bắt buộc đăng nhập đúng vai trò. Chưa đăng nhập → trang 09 (kèm callbackUrl để quay lại);
 * sai vai trò → trang mặc định của vai trò đó.
 */
export async function requireRole(role: Role, callbackUrl?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(callbackUrl ? `/dang-nhap?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/dang-nhap");
  }
  if (user.role !== role) redirect(HOME_BY_ROLE[user.role]);
  return user;
}

/** Dùng trong server action: trả lỗi thay vì redirect. */
export async function getCustomerOrNull(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  return user?.role === "CUSTOMER" ? user : null;
}
