"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getProviderOrNull } from "@/lib/session";
import { changeBookingStatus } from "@/lib/bookings";
import { canTransition } from "@/lib/booking-status";
import { checkSlot } from "@/lib/availability";
import { fromVnLocal } from "@/lib/format";
import {
  type ActionResult,
  optionalPhoneSchema,
  optionalUrlSchema,
  parseMoney,
  phoneSchema,
  splitList,
  zodFieldErrors,
} from "@/lib/form";

// Server action của khu vực đối tác (08.2–08.5). Mọi truy vấn đều lọc theo provider_id của đối tác đang đăng nhập.

const NOT_PROVIDER: ActionResult = { error: "Phiên đăng nhập đã hết hoặc đơn vị chưa được duyệt. Bạn đăng nhập lại nhé." };

function isOverlapError(e: unknown) {
  return e instanceof Error && /no_caregiver_overlap|exclusion constraint|23P01/.test(e.message);
}

// ===================== 08.5 Quản lý lịch đặt =====================

/** Chọn nhân viên + xác nhận lịch đặt PENDING → CONFIRMED */
export async function confirmBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const caregiverId = String(formData.get("caregiverId") ?? "");
  if (!caregiverId) return { fieldErrors: { caregiverId: "Bạn chọn nhân viên phụ trách trước khi xác nhận" } };

  const booking = await prisma.booking.findFirst({
    where: { id: String(formData.get("bookingId")), providerId: ctx.provider.id },
    include: { service: true, order: { select: { paymentStatus: true } } },
  });
  if (!booking) return { error: "Không tìm thấy lịch đặt." };
  if (!canTransition(booking.status, "CONFIRMED", "PROVIDER")) return { error: "Lịch đặt này không còn ở trạng thái chờ xác nhận." };
  if (booking.order.paymentStatus !== "PAID") return { error: "Đơn chưa được thanh toán nên chưa xác nhận được." };

  const check = await checkSlot({
    service: booking.service,
    caregiverId,
    startAt: booking.startAt,
    quantity: booking.quantity,
    existingBookingId: booking.id,
  });
  if (!check.ok) return { fieldErrors: { caregiverId: check.error } };

  try {
    await prisma.$transaction((tx) =>
      changeBookingStatus(tx, {
        bookingId: booking.id,
        from: "PENDING",
        to: "CONFIRMED",
        actor: "PROVIDER",
        userId: ctx.user.id,
        note: booking.caregiverId === caregiverId ? "Đơn vị xác nhận" : "Đơn vị phân công nhân viên và xác nhận",
        extra: { caregiverId, confirmedAt: new Date() },
      }),
    );
  } catch (e) {
    if (isOverlapError(e)) return { fieldErrors: { caregiverId: "Nhân viên vừa có lịch khác trùng giờ. Bạn chọn nhân viên khác nhé." } };
    return { error: (e as Error).message };
  }
  revalidatePath("/doi-tac", "layout");
  return { ok: true, message: "Đã xác nhận lịch đặt." };
}

/** Từ chối lịch đặt PENDING (hoàn 100%, admin ghi nhận hoàn tiền) */
export async function rejectBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 5) return { fieldErrors: { reason: "Bạn ghi rõ lý do từ chối (ít nhất 5 ký tự) để khách hiểu nhé" } };
  const booking = await prisma.booking.findFirst({
    where: { id: String(formData.get("bookingId")), providerId: ctx.provider.id },
  });
  if (!booking) return { error: "Không tìm thấy lịch đặt." };
  if (!canTransition(booking.status, "REJECTED", "PROVIDER")) return { error: "Lịch đặt này không còn ở trạng thái chờ xác nhận." };
  try {
    await prisma.$transaction((tx) =>
      changeBookingStatus(tx, {
        bookingId: booking.id,
        from: "PENDING",
        to: "REJECTED",
        actor: "PROVIDER",
        userId: ctx.user.id,
        note: `Đơn vị từ chối: ${reason.slice(0, 500)}. Hoàn 100%`,
        extra: { rejectReason: reason.slice(0, 500) },
      }),
    );
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/doi-tac", "layout");
  return { ok: true, message: "Đã từ chối lịch đặt." };
}

/** Đánh dấu hoàn thành (chỉ sau giờ kết thúc). Tăng số lịch hoàn thành của đơn vị và số đã bán của gói. */
export async function completeBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const booking = await prisma.booking.findFirst({
    where: { id: String(formData.get("bookingId")), providerId: ctx.provider.id },
  });
  if (!booking) return { error: "Không tìm thấy lịch đặt." };
  if (!canTransition(booking.status, "COMPLETED", "PROVIDER")) return { error: "Chỉ lịch đặt đã xác nhận mới đánh dấu hoàn thành được." };
  const now = new Date();
  if (booking.endAt > now) return { error: "Lịch đặt chưa tới giờ kết thúc nên chưa đánh dấu hoàn thành được." };
  try {
    await prisma.$transaction(async (tx) => {
      await changeBookingStatus(tx, {
        bookingId: booking.id,
        from: "CONFIRMED",
        to: "COMPLETED",
        actor: "PROVIDER",
        userId: ctx.user.id,
        note: "Đơn vị đánh dấu hoàn thành",
        extra: { completedAt: now },
      });
      await tx.provider.update({ where: { id: booking.providerId }, data: { completedBookingCount: { increment: 1 } } });
      await tx.service.update({ where: { id: booking.serviceId }, data: { soldCount: { increment: 1 } } });
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/doi-tac", "layout");
  return { ok: true, message: "Đã đánh dấu hoàn thành." };
}

// ===================== 08.3 Dịch vụ & bảng giá =====================

const serviceSchema = z
  .object({
    name: z.string().trim().min(3, "Bạn nhập tên gói (ít nhất 3 ký tự)").max(150, "Tên gói tối đa 150 ký tự"),
    categoryId: z.string().uuid("Bạn chọn loại dịch vụ"),
    description: z.string().trim().max(3000, "Mô tả tối đa 3000 ký tự"),
    imageUrl: optionalUrlSchema,
    includedFeatures: z.string().max(3000),
    pricingUnit: z.enum(["HOUR", "SESSION", "VISIT", "MONTH"], { message: "Bạn chọn đơn vị tính" }),
    price: z.number({ message: "Bạn nhập giá gốc" }).int().min(10_000, "Giá gốc tối thiểu 10.000đ").max(500_000_000, "Giá quá lớn"),
    durationMinutes: z.number().int().min(15, "Thời lượng tối thiểu 15 phút").max(24 * 60, "Thời lượng tối đa 24 giờ").nullable(),
    minQuantity: z.number().int().min(1, "Số lượng tối thiểu từ 1").max(100),
    maxQuantity: z.number().int().min(1).max(100).nullable(),
    salePrice: z.number().int().min(0).nullable(),
    saleStart: z.string(),
    saleEnd: z.string(),
    isFlashSale: z.boolean(),
  })
  .superRefine((d, ctx) => {
    const unitHasDuration = d.pricingUnit === "SESSION" || d.pricingUnit === "VISIT";
    if (unitHasDuration && !d.durationMinutes) {
      ctx.addIssue({ code: "custom", path: ["durationMinutes"], message: "Gói tính theo buổi/lượt cần thời lượng mỗi buổi" });
    }
    if (d.maxQuantity != null && d.maxQuantity < d.minQuantity) {
      ctx.addIssue({ code: "custom", path: ["maxQuantity"], message: "Số lượng tối đa cần lớn hơn hoặc bằng tối thiểu" });
    }
    if (d.salePrice != null) {
      if (d.salePrice >= d.price) ctx.addIssue({ code: "custom", path: ["salePrice"], message: "Giá khuyến mãi cần thấp hơn giá gốc" });
      if (!d.saleStart) ctx.addIssue({ code: "custom", path: ["saleStart"], message: "Bạn chọn thời gian bắt đầu khuyến mãi" });
      if (!d.saleEnd) ctx.addIssue({ code: "custom", path: ["saleEnd"], message: "Bạn chọn thời gian kết thúc khuyến mãi" });
      if (d.saleStart && d.saleEnd && d.saleEnd <= d.saleStart) {
        ctx.addIssue({ code: "custom", path: ["saleEnd"], message: "Thời gian kết thúc cần sau thời gian bắt đầu" });
      }
    } else if (d.isFlashSale) {
      ctx.addIssue({ code: "custom", path: ["salePrice"], message: "Flash sale cần có giá khuyến mãi" });
    }
  });

/** "2026-12-24T08:00" (giờ VN) → Date */
function parseVnDateTime(s: string): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(s);
  return m ? fromVnLocal(m[1], m[2]) : null;
}

/** Thêm hoặc sửa gói dịch vụ */
export async function saveServiceAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const num = (k: string) => (raw[k]?.trim() ? Number(raw[k].replace(/[^\d]/g, "")) : null);
  const parsed = serviceSchema.safeParse({
    name: raw.name ?? "",
    categoryId: raw.categoryId ?? "",
    description: raw.description ?? "",
    imageUrl: raw.imageUrl ?? "",
    includedFeatures: raw.includedFeatures ?? "",
    pricingUnit: raw.pricingUnit,
    price: parseMoney(raw.price) ?? undefined,
    durationMinutes: num("durationMinutes"),
    minQuantity: num("minQuantity") ?? 1,
    maxQuantity: num("maxQuantity"),
    salePrice: parseMoney(raw.salePrice),
    saleStart: raw.saleStart ?? "",
    saleEnd: raw.saleEnd ?? "",
    isFlashSale: raw.isFlashSale === "on",
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;

  const category = await prisma.serviceCategory.findFirst({ where: { id: d.categoryId, isActive: true } });
  if (!category) return { fieldErrors: { categoryId: "Loại dịch vụ không còn hoạt động, bạn chọn loại khác" } };

  const perSession = d.pricingUnit === "SESSION" || d.pricingUnit === "VISIT";
  const data = {
    name: d.name,
    categoryId: d.categoryId,
    description: d.description || null,
    imageUrl: d.imageUrl || null,
    includedFeatures: splitList(d.includedFeatures, 15),
    pricingUnit: d.pricingUnit,
    price: d.price,
    durationMinutes: perSession ? d.durationMinutes : null,
    minQuantity: perSession ? 1 : d.minQuantity,
    maxQuantity: perSession ? 1 : d.maxQuantity,
    salePrice: d.salePrice,
    saleStartsAt: d.salePrice != null ? parseVnDateTime(d.saleStart) : null,
    saleEndsAt: d.salePrice != null ? parseVnDateTime(d.saleEnd) : null,
    isFlashSale: d.salePrice != null && d.isFlashSale,
  };

  const id = raw.id || null;
  if (id) {
    const existing = await prisma.service.findFirst({ where: { id, providerId: ctx.provider.id } });
    if (!existing) return { error: "Không tìm thấy gói dịch vụ." };
    await prisma.service.update({ where: { id }, data });
  } else {
    await prisma.service.create({ data: { ...data, providerId: ctx.provider.id } });
  }
  revalidatePath("/doi-tac/dich-vu");
  revalidatePath(`/nha-cung-cap/${ctx.provider.slug ?? ctx.provider.id}`);
  redirect(`/doi-tac/dich-vu?da-luu=${id ? "sua" : "them"}`);
}

/** Ẩn / hiện gói (gói ẩn không hiện trên sàn, lịch đặt cũ vẫn giữ) */
export async function toggleServiceAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const service = await prisma.service.findFirst({ where: { id: String(formData.get("id")), providerId: ctx.provider.id } });
  if (!service) return { error: "Không tìm thấy gói dịch vụ." };
  const hide = service.status === "ACTIVE";
  await prisma.$transaction([
    prisma.service.update({ where: { id: service.id }, data: { status: hide ? "HIDDEN" : "ACTIVE" } }),
    // Gói bị ẩn thì bỏ khỏi giỏ hàng của khách
    ...(hide ? [prisma.cartItem.deleteMany({ where: { serviceId: service.id } })] : []),
  ]);
  revalidatePath("/doi-tac/dich-vu");
  return { ok: true };
}

// ===================== 08.4 Nhân viên chăm sóc =====================

const caregiverSchema = z.object({
  fullName: z.string().trim().min(2, "Bạn nhập họ tên nhân viên").max(120, "Họ tên tối đa 120 ký tự"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], { message: "Bạn chọn giới tính" }),
  birthYear: z
    .number()
    .int()
    .min(1950, "Năm sinh từ 1950")
    .max(new Date().getFullYear() - 18, "Nhân viên cần đủ 18 tuổi")
    .nullable(),
  yearsExperience: z.number().int().min(0, "Số năm kinh nghiệm không âm").max(50, "Tối đa 50 năm"),
  phone: optionalPhoneSchema,
  avatarUrl: optionalUrlSchema,
  bio: z.string().trim().max(2000, "Giới thiệu tối đa 2000 ký tự"),
  skills: z.string().max(2000),
  certificates: z.string().max(2000),
});

const windowSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
});

const WEEKDAY_NAME = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** "08:30" → Date dùng cho cột time */
const toTime = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00Z`);

/** Thêm hoặc sửa nhân viên, gói làm được và lịch rảnh theo tuần */
export async function saveCaregiverAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = caregiverSchema.safeParse({
    fullName: raw.fullName ?? "",
    gender: raw.gender,
    birthYear: raw.birthYear?.trim() ? Number(raw.birthYear) : null,
    yearsExperience: Number(raw.yearsExperience || 0),
    phone: raw.phone ?? "",
    avatarUrl: raw.avatarUrl ?? "",
    bio: raw.bio ?? "",
    skills: raw.skills ?? "",
    certificates: raw.certificates ?? "",
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;

  // Gói làm được: chỉ nhận gói của chính đơn vị
  const serviceIds = formData.getAll("serviceIds").map(String);
  const ownServices = await prisma.service.findMany({
    where: { id: { in: serviceIds }, providerId: ctx.provider.id },
    select: { id: true },
  });

  // Lịch rảnh theo tuần
  let windows: z.infer<typeof windowSchema>[];
  try {
    windows = z.array(windowSchema).max(30).parse(JSON.parse(raw.availability || "[]"));
  } catch {
    return { fieldErrors: { availability: "Lịch rảnh chưa hợp lệ, bạn kiểm tra lại giờ bắt đầu/kết thúc" } };
  }
  for (const w of windows) {
    if (w.end <= w.start) {
      return { fieldErrors: { availability: `${WEEKDAY_NAME[w.weekday]}: giờ kết thúc cần sau giờ bắt đầu` } };
    }
  }
  for (let wd = 0; wd < 7; wd++) {
    const day = windows.filter((w) => w.weekday === wd).sort((a, b) => a.start.localeCompare(b.start));
    for (let i = 1; i < day.length; i++) {
      if (day[i].start < day[i - 1].end) {
        return { fieldErrors: { availability: `${WEEKDAY_NAME[wd]}: các khung giờ đang chồng lên nhau` } };
      }
    }
  }

  const data = {
    fullName: d.fullName,
    gender: d.gender,
    birthYear: d.birthYear,
    yearsExperience: d.yearsExperience,
    phone: d.phone || null,
    avatarUrl: d.avatarUrl || null,
    bio: d.bio || null,
    skills: splitList(d.skills),
    certificates: splitList(d.certificates),
  };
  const id = raw.id || null;
  if (id) {
    const existing = await prisma.caregiver.findFirst({ where: { id, providerId: ctx.provider.id } });
    if (!existing) return { error: "Không tìm thấy nhân viên." };
  }
  await prisma.$transaction(async (tx) => {
    const cg = id
      ? await tx.caregiver.update({ where: { id }, data })
      : await tx.caregiver.create({ data: { ...data, providerId: ctx.provider.id } });
    await tx.caregiverService.deleteMany({ where: { caregiverId: cg.id } });
    if (ownServices.length) {
      await tx.caregiverService.createMany({ data: ownServices.map((s) => ({ caregiverId: cg.id, serviceId: s.id })) });
    }
    await tx.caregiverWeeklyAvailability.deleteMany({ where: { caregiverId: cg.id } });
    if (windows.length) {
      await tx.caregiverWeeklyAvailability.createMany({
        data: windows.map((w) => ({ caregiverId: cg.id, weekday: w.weekday, startTime: toTime(w.start), endTime: toTime(w.end) })),
      });
    }
  });
  revalidatePath("/doi-tac/nhan-vien");
  redirect(`/doi-tac/nhan-vien?da-luu=${id ? "sua" : "them"}`);
}

/** Cho nhân viên nghỉ / làm lại. Nhân viên nghỉ không nhận lịch mới; lịch đã xác nhận vẫn giữ. */
export async function toggleCaregiverAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const cg = await prisma.caregiver.findFirst({ where: { id: String(formData.get("id")), providerId: ctx.provider.id } });
  if (!cg) return { error: "Không tìm thấy nhân viên." };
  await prisma.caregiver.update({ where: { id: cg.id }, data: { status: cg.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" } });
  revalidatePath("/doi-tac/nhan-vien");
  return { ok: true };
}

// ===================== 08.2 Hồ sơ đơn vị =====================

const profileSchema = z.object({
  name: z.string().trim().min(3, "Bạn nhập tên đơn vị").max(150, "Tên đơn vị tối đa 150 ký tự"),
  phone: phoneSchema,
  email: z.string().trim().toLowerCase().email("Email liên hệ chưa đúng định dạng"),
  provinceCode: z.string().min(1, "Bạn chọn tỉnh/thành phố đặt trụ sở"),
  headOfficeAddress: z.string().trim().min(5, "Bạn nhập địa chỉ trụ sở").max(255, "Địa chỉ tối đa 255 ký tự"),
  description: z.string().trim().max(3000, "Giới thiệu tối đa 3000 ký tự"),
  logoUrl: optionalUrlSchema,
  coverImageUrl: optionalUrlSchema,
  cancellationPolicy: z.string().trim().max(2000, "Chính sách hủy tối đa 2000 ký tự"),
  hasInsurance: z.boolean(),
  bankName: z.string().trim().max(100),
  bankAccountNumber: z
    .string()
    .trim()
    .refine((s) => s === "" || /^\d{6,20}$/.test(s), "Số tài khoản gồm 6–20 chữ số"),
  bankAccountName: z.string().trim().max(120),
});

/** Cập nhật hồ sơ đơn vị, tài khoản ngân hàng và khu vực phục vụ */
export async function updateProviderProfileAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const ctx = await getProviderOrNull();
  if (!ctx) return NOT_PROVIDER;
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = profileSchema.safeParse({
    name: raw.name ?? "",
    phone: raw.phone ?? "",
    email: raw.email ?? "",
    provinceCode: raw.provinceCode ?? "",
    headOfficeAddress: raw.headOfficeAddress ?? "",
    description: raw.description ?? "",
    logoUrl: raw.logoUrl ?? "",
    coverImageUrl: raw.coverImageUrl ?? "",
    cancellationPolicy: raw.cancellationPolicy ?? "",
    hasInsurance: raw.hasInsurance === "on",
    bankName: raw.bankName ?? "",
    bankAccountNumber: raw.bankAccountNumber ?? "",
    bankAccountName: (raw.bankAccountName ?? "").toUpperCase(),
  });
  if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) };
  const d = parsed.data;
  const bankFilled = [d.bankName, d.bankAccountNumber, d.bankAccountName].filter(Boolean).length;
  if (bankFilled > 0 && bankFilled < 3) {
    return { fieldErrors: { bankName: "Bạn nhập đủ ngân hàng, số tài khoản và tên chủ tài khoản" } };
  }

  const areaCodes = [...new Set(formData.getAll("areaCodes").map(String))].slice(0, 200);
  if (areaCodes.length === 0) return { fieldErrors: { areaCodes: "Bạn chọn ít nhất 1 khu vực phục vụ" } };
  const validAreas = await prisma.administrativeUnit.findMany({ where: { code: { in: areaCodes } }, select: { code: true } });
  if (validAreas.length !== areaCodes.length) return { fieldErrors: { areaCodes: "Có khu vực không hợp lệ, bạn chọn lại nhé" } };

  try {
    await prisma.$transaction([
      prisma.provider.update({
        where: { id: ctx.provider.id },
        data: {
          name: d.name,
          phone: d.phone,
          email: d.email,
          provinceCode: d.provinceCode,
          headOfficeAddress: d.headOfficeAddress,
          description: d.description || null,
          logoUrl: d.logoUrl || null,
          coverImageUrl: d.coverImageUrl || null,
          cancellationPolicy: d.cancellationPolicy || null,
          hasInsurance: d.hasInsurance,
          bankName: d.bankName || null,
          bankAccountNumber: d.bankAccountNumber || null,
          bankAccountName: d.bankAccountName || null,
        },
      }),
      prisma.providerServiceArea.deleteMany({ where: { providerId: ctx.provider.id, areaCode: { notIn: areaCodes } } }),
      prisma.providerServiceArea.createMany({
        data: areaCodes.map((areaCode) => ({ providerId: ctx.provider.id, areaCode })),
        skipDuplicates: true,
      }),
    ]);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) return { error: "Không lưu được hồ sơ, bạn thử lại nhé." };
    throw e;
  }
  revalidatePath("/doi-tac", "layout");
  return { ok: true, message: "Đã lưu hồ sơ đơn vị." };
}
