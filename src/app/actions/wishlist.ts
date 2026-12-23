"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCustomerOrNull } from "@/lib/session";

/** Thả tim / bỏ thích đơn vị. Chưa đăng nhập → trang 09, đăng nhập xong quay lại trang đang xem. */
export async function toggleWishlistAction(formData: FormData) {
  const providerId = String(formData.get("providerId") ?? "");
  const returnTo = String(formData.get("returnTo") ?? "/");
  const user = await getCustomerOrNull();
  if (!user) redirect(`/dang-nhap?callbackUrl=${encodeURIComponent(returnTo.startsWith("/") ? returnTo : "/")}`);

  const key = { customerId_providerId: { customerId: user.id, providerId } };
  const existing = await prisma.wishlist.findUnique({ where: key });
  if (existing) await prisma.wishlist.delete({ where: key });
  else {
    const provider = await prisma.provider.findUnique({ where: { id: providerId }, select: { id: true } });
    if (provider) await prisma.wishlist.create({ data: { customerId: user.id, providerId } });
  }
  revalidatePath(returnTo.split("?")[0] || "/");
  revalidatePath("/tai-khoan/yeu-thich");
}
