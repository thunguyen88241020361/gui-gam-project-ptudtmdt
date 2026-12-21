"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCustomerOrNull } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { checkSlot, getSlots, type Slot } from "@/lib/availability";
import { clampQuantity, computeEndAt } from "@/lib/pricing";
import { fromVnLocal } from "@/lib/format";
import { VOUCHER_COOKIE, getCart } from "@/lib/cart";
import { validateVoucher } from "@/lib/voucher";

/** Khung giờ trống cho bộ chọn giờ trang 05 */
export async function getSlotsAction(input: {
  serviceId: string;
  caregiverId: string | null;
  date: string;
  quantity: number;
  cartItemId?: string;
}): Promise<Slot[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return [];
  const service = await prisma.service.findFirst({ where: { id: input.serviceId, status: "ACTIVE" } });
  if (!service) return [];
  const user = await getCustomerOrNull();
  return getSlots({
    service,
    caregiverId: input.caregiverId || null,
    date: input.date,
    quantity: clampQuantity(service, input.quantity),
    customerId: user?.id,
    excludeCartItemId: input.cartItemId,
  });
}

export type AddToCartResult =
  | { ok: true; redirectTo: string }
  | { ok: false; needLogin: true }
  | { ok: false; conflictProvider: string }
  | { ok: false; error: string };

/**
 * Thêm lịch vào giỏ (hoặc sửa 1 dòng giỏ khi có cartItemId). Kiểm tra theo PROJECT_SPEC 7.4, 7.9.
 * mode "now" = "Đặt ngay": thêm vào giỏ rồi chuyển thẳng tới trang 19.
 */
export async function addToCartAction(input: {
  serviceId: string;
  caregiverId: string | null;
  date: string;
  time: string;
  quantity: number;
  mode: "cart" | "now";
  replaceCart?: boolean;
  cartItemId?: string;
}): Promise<AddToCartResult> {
  const user = await getCustomerOrNull();
  if (!user) return { ok: false, needLogin: true };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) {
    return { ok: false, error: "Bạn vui lòng chọn ngày và giờ bắt đầu." };
  }

  const service = await prisma.service.findFirst({
    where: { id: input.serviceId, status: "ACTIVE", category: { isActive: true }, provider: { status: "APPROVED", owner: { status: "ACTIVE" } } },
    include: { provider: { select: { id: true, name: true } } },
  });
  if (!service) return { ok: false, error: "Gói dịch vụ không còn được cung cấp." };

  const settings = await getSettings();
  const quantity = clampQuantity(service, input.quantity);
  const startAt = fromVnLocal(input.date, input.time);

  // Dòng đang sửa phải thuộc khách này
  if (input.cartItemId) {
    const own = await prisma.cartItem.findFirst({ where: { id: input.cartItemId, customerId: user.id } });
    if (!own) return { ok: false, error: "Không tìm thấy lịch trong giỏ để sửa." };
  }

  // Giỏ chỉ gồm gói của 1 đơn vị
  const others = await prisma.cartItem.findMany({
    where: { customerId: user.id, ...(input.cartItemId ? { id: { not: input.cartItemId } } : {}) },
    include: { provider: { select: { name: true } }, service: true },
  });
  const otherProvider = others.find((c) => c.providerId !== service.providerId);
  if (otherProvider && !input.replaceCart) return { ok: false, conflictProvider: otherProvider.provider.name };
  const sameProviderOthers = otherProvider ? [] : others;
  if (!input.cartItemId && sameProviderOthers.length >= settings["cart.max_items"]) {
    return { ok: false, error: `Giỏ hàng tối đa ${settings["cart.max_items"]} lịch. Bạn thanh toán bớt trước khi thêm nhé.` };
  }

  // Bước 1–3: thời gian, nhân viên, trùng lịch nhân viên (kể cả các dòng khác trong giỏ)
  const check = await checkSlot({
    service,
    caregiverId: input.caregiverId || null,
    startAt,
    quantity,
    customerId: otherProvider ? undefined : user.id,
    excludeCartItemId: input.cartItemId,
  });
  if (!check.ok) return { ok: false, error: check.error };

  // Bước 4: hai dòng của cùng giỏ giao giờ nhau → báo lỗi (cùng một người được chăm sóc)
  const clash = sameProviderOthers.find((c) => {
    const end = computeEndAt(c.startAt, c.service.pricingUnit, c.quantity, c.service.durationMinutes);
    return c.startAt < check.endAt && startAt < end;
  });
  if (clash) return { ok: false, error: "Khung giờ này trùng với một lịch khác trong giỏ của bạn." };

  await prisma.$transaction(async (tx) => {
    if (otherProvider && input.replaceCart) await tx.cartItem.deleteMany({ where: { customerId: user.id, id: { not: input.cartItemId } } });
    const data = {
      customerId: user.id,
      providerId: service.providerId,
      serviceId: service.id,
      caregiverId: input.caregiverId || null,
      startAt,
      quantity,
    };
    if (input.cartItemId) await tx.cartItem.update({ where: { id: input.cartItemId }, data });
    else await tx.cartItem.create({ data });
  });
  if (otherProvider && input.replaceCart) (await cookies()).delete(VOUCHER_COOKIE);

  revalidatePath("/", "layout");
  return { ok: true, redirectTo: input.mode === "now" || input.cartItemId ? "/gio-hang" : "/gio-hang" };
}

export async function removeCartItemAction(formData: FormData) {
  const user = await getCustomerOrNull();
  if (!user) return;
  await prisma.cartItem.deleteMany({ where: { id: String(formData.get("id")), customerId: user.id } });
  revalidatePath("/", "layout");
}

/** Đổi số lượng 1 dòng trong giỏ, kiểm tra lại lịch trống */
export async function updateCartQuantityAction(_: unknown, formData: FormData): Promise<{ error?: string; id?: string } | null> {
  const user = await getCustomerOrNull();
  if (!user) return { error: "Bạn cần đăng nhập lại." };
  const id = String(formData.get("id"));
  const item = await prisma.cartItem.findFirst({ where: { id, customerId: user.id }, include: { service: true } });
  if (!item) return { error: "Không tìm thấy lịch trong giỏ.", id };
  const quantity = clampQuantity(item.service, Number(formData.get("quantity")));
  if (quantity === item.quantity) return null;

  const check = await checkSlot({
    service: item.service,
    caregiverId: item.caregiverId,
    startAt: item.startAt,
    quantity,
    customerId: user.id,
    excludeCartItemId: item.id,
  });
  if (!check.ok) return { error: check.error, id };
  const others = await prisma.cartItem.findMany({ where: { customerId: user.id, id: { not: id } }, include: { service: true } });
  const clash = others.some((c) => {
    const end = computeEndAt(c.startAt, c.service.pricingUnit, c.quantity, c.service.durationMinutes);
    return c.startAt < check.endAt && item.startAt < end;
  });
  if (clash) return { error: "Số lượng mới làm lịch này trùng giờ với lịch khác trong giỏ.", id };

  await prisma.cartItem.update({ where: { id }, data: { quantity } });
  revalidatePath("/gio-hang");
  return null;
}

/** Áp mã giảm giá (lưu trong cookie, server kiểm tra lại mỗi lần tính tiền) */
export async function applyVoucherAction(_: unknown, formData: FormData): Promise<{ error?: string; success?: string } | null> {
  const user = await getCustomerOrNull();
  if (!user) return { error: "Bạn cần đăng nhập lại." };
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const cart = await getCart(user.id);
  if (!cart.provider) return { error: "Giỏ hàng đang trống." };
  const check = await validateVoucher({ code, customerId: user.id, providerId: cart.provider.id, subtotalSum: cart.summary.subtotalSum });
  if (!check.ok) return { error: check.error };
  (await cookies()).set(VOUCHER_COOKIE, check.voucher.code, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  revalidatePath("/gio-hang");
  return { success: `Đã áp dụng mã ${check.voucher.code}.` };
}

export async function removeVoucherAction() {
  (await cookies()).delete(VOUCHER_COOKIE);
  revalidatePath("/gio-hang");
}
