"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/lib/auth";
import { HOME_BY_ROLE, type Role } from "@/lib/constants";

export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
} | null;

/** Chỉ nhận đường dẫn nội bộ để tránh chuyển hướng ra trang ngoài */
function safeCallback(url: unknown): string | null {
  if (typeof url !== "string" || !url.startsWith("/") || url.startsWith("//")) return null;
  return url;
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const phoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s.]/g, ""))
  .refine((s) => /^0\d{9}$/.test(s), "Số điện thoại cần đủ 10 chữ số, bắt đầu bằng 0");

// ---------- 09 Đăng nhập ----------
export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Bạn vui lòng nhập email và mật khẩu.", values: { email } };

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (e) {
    if (e instanceof AuthError) {
      const code = (e as AuthError & { code?: string }).code;
      return {
        error:
          code === "locked"
            ? "Tài khoản của bạn đang bị khóa. Vui lòng liên hệ hotro@guigam.vn để được hỗ trợ."
            : "Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại nhé.",
        values: { email },
      };
    }
    throw e;
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const role = (user?.role ?? "CUSTOMER") as Role;
  const callback = safeCallback(formData.get("callbackUrl"));
  // Khách quay lại trang đang xem; đối tác/admin về trang mặc định của vai trò
  if (role === "CUSTOMER") redirect(callback && !callback.startsWith("/doi-tac") && !callback.startsWith("/admin") ? callback : "/");
  if (role === "PROVIDER") {
    const provider = await prisma.provider.findFirst({ where: { owner: { email } }, select: { status: true } });
    redirect(provider?.status === "APPROVED" ? HOME_BY_ROLE.PROVIDER : "/dang-ky-doi-tac");
  }
  redirect(HOME_BY_ROLE[role]);
}

// ---------- 10a Đăng ký khách hàng ----------
const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Bạn vui lòng nhập họ tên").max(120, "Họ tên tối đa 120 ký tự"),
    email: z.string().trim().toLowerCase().email("Email chưa đúng định dạng, ví dụ: ten@gmail.com"),
    phone: phoneSchema,
    password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
    confirmPassword: z.string(),
    agree: z.literal("on", { message: "Bạn cần đồng ý với điều khoản sử dụng" }),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu nhập lại chưa khớp" });

export async function registerCustomerAction(_: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { fullName: raw.fullName ?? "", email: raw.email ?? "", phone: raw.phone ?? "" };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { fieldErrors: { email: "Email này đã được đăng ký. Bạn thử đăng nhập nhé." }, values };

  await prisma.user.create({
    data: {
      email: parsed.data.email,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      role: "CUSTOMER",
    },
  });
  await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
  redirect(safeCallback(raw.callbackUrl) ?? "/");
}

// ---------- 10b Đăng ký đối tác ----------
const providerInfoSchema = z.object({
  providerName: z.string().trim().min(3, "Bạn vui lòng nhập tên đơn vị").max(150, "Tên đơn vị tối đa 150 ký tự"),
  providerPhone: phoneSchema,
  providerEmail: z.string().trim().toLowerCase().email("Email liên hệ chưa đúng định dạng"),
  provinceCode: z.string().min(1, "Bạn vui lòng chọn tỉnh/thành phố"),
  headOfficeAddress: z.string().trim().min(5, "Bạn vui lòng nhập địa chỉ trụ sở").max(255),
  description: z.string().trim().max(2000).optional(),
  hasInsurance: z.string().optional(),
});

const providerAccountSchema = z
  .object({
    fullName: z.string().trim().min(2, "Bạn vui lòng nhập họ tên người đại diện").max(120),
    email: z.string().trim().toLowerCase().email("Email chưa đúng định dạng, ví dụ: ten@congty.vn"),
    phone: phoneSchema,
    password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
    confirmPassword: z.string(),
    agree: z.literal("on", { message: "Bạn cần đồng ý với điều khoản hợp tác" }),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu nhập lại chưa khớp" });

async function uniqueSlug(name: string, excludeId?: string) {
  const { slugify } = await import("@/lib/codes");
  const base = slugify(name) || "don-vi";
  for (let i = 0; ; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    const hit = await prisma.provider.findFirst({ where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) } });
    if (!hit) return slug;
  }
}

export async function registerProviderAction(_: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const { password: _p, confirmPassword: _c, ...values } = raw;
  const info = providerInfoSchema.safeParse(raw);

  // Đơn vị bị từ chối gửi lại hồ sơ
  const { getCurrentUser } = await import("@/lib/session");
  const current = await getCurrentUser();
  if (current?.role === "PROVIDER") {
    if (!info.success) return { fieldErrors: fieldErrors(info.error), values };
    const provider = await prisma.provider.findUnique({ where: { ownerUserId: current.id } });
    if (!provider || provider.status !== "REJECTED") redirect("/dang-ky-doi-tac");
    await prisma.provider.update({
      where: { id: provider.id },
      data: {
        name: info.data.providerName,
        slug: await uniqueSlug(info.data.providerName, provider.id),
        phone: info.data.providerPhone,
        email: info.data.providerEmail,
        provinceCode: info.data.provinceCode,
        headOfficeAddress: info.data.headOfficeAddress,
        description: info.data.description || null,
        hasInsurance: info.data.hasInsurance === "on",
        status: "PENDING",
        rejectionReason: null,
      },
    });
    redirect("/dang-ky-doi-tac");
  }
  if (current) return { error: "Bạn đang đăng nhập bằng tài khoản khác. Vui lòng đăng xuất để đăng ký đối tác.", values };

  const account = providerAccountSchema.safeParse(raw);
  if (!info.success || !account.success) {
    return {
      fieldErrors: {
        ...(info.success ? {} : fieldErrors(info.error)),
        ...(account.success ? {} : fieldErrors(account.error)),
      },
      values,
    };
  }
  const exists = await prisma.user.findUnique({ where: { email: account.data.email } });
  if (exists) return { fieldErrors: { email: "Email này đã được đăng ký. Bạn thử đăng nhập nhé." }, values };

  const slug = await uniqueSlug(info.data.providerName);
  await prisma.user.create({
    data: {
      email: account.data.email,
      passwordHash: await bcrypt.hash(account.data.password, 10),
      fullName: account.data.fullName,
      phone: account.data.phone,
      role: "PROVIDER",
      provider: {
        create: {
          name: info.data.providerName,
          slug,
          phone: info.data.providerPhone,
          email: info.data.providerEmail,
          provinceCode: info.data.provinceCode,
          headOfficeAddress: info.data.headOfficeAddress,
          description: info.data.description || null,
          hasInsurance: info.data.hasInsurance === "on",
          status: "PENDING",
        },
      },
    },
  });
  await signIn("credentials", { email: account.data.email, password: account.data.password, redirect: false });
  redirect("/dang-ky-doi-tac");
}

// ---------- 20 Hồ sơ cá nhân ----------
const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Bạn vui lòng nhập họ tên").max(120, "Họ tên tối đa 120 ký tự"),
  phone: phoneSchema,
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine((s) => s === "" || /^https:\/\/\S+$/.test(s), "Đường dẫn ảnh cần bắt đầu bằng https://"),
});

export async function updateProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const { getCurrentUser } = await import("@/lib/session");
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?callbackUrl=/tai-khoan/ho-so");
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values: raw };
  await prisma.user.update({
    where: { id: user.id },
    data: { fullName: parsed.data.fullName, phone: parsed.data.phone, avatarUrl: parsed.data.avatarUrl || null },
  });
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/", "layout");
  return { values: raw, success: "Đã lưu thay đổi." };
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Bạn vui lòng nhập mật khẩu hiện tại"),
    newPassword: z.string().min(8, "Mật khẩu mới cần ít nhất 8 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ["confirmPassword"], message: "Mật khẩu nhập lại chưa khớp" });

export async function changePasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const { getCurrentUser } = await import("@/lib/session");
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?callbackUrl=/tai-khoan/ho-so");
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const db = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(parsed.data.currentPassword, db.passwordHash))) {
    return { fieldErrors: { currentPassword: "Mật khẩu hiện tại chưa đúng" } };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 10) } });
  return { success: "Đã đổi mật khẩu." };
}
