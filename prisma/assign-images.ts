import type { PrismaClient } from "@prisma/client";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

// Gán ảnh trong public/images cho gói dịch vụ, đơn vị và nhân viên theo tên file.
// Quy tắc đặt tên: public/images/README.md. Không đụng tới ảnh đối tác đã nhập bằng link https://.

const IMAGES = path.resolve(__dirname, "../public/images");

/** Ảnh riêng cho từng gói; gói không có ảnh riêng dùng ảnh theo loại dịch vụ */
const SERVICE_FILES: Record<string, string> = {
  "Chăm sóc sinh hoạt tiêu chuẩn theo giờ": "hourly-standard",
  "Chăm sóc người bệnh sau phẫu thuật (ca 4 giờ)": "post-op-session",
  "Chăm sóc & nấu ăn dinh dưỡng tại nhà": "hourly-cooking",
  "Nấu ăn dinh dưỡng cho người cao tuổi": "hourly-cooking",
  "Gói chăm sóc toàn diện 1 tháng (giờ hành chính)": "monthly-day",
  "Tập vật lý trị liệu phục hồi chức năng (1 lượt)": "physio-visit",
  "Chăm sóc người bệnh tai biến theo giờ": "stroke-hourly",
  "Chăm sóc cao cấp theo giờ (Song ngữ cơ bản)": "premium-hourly",
  "Gói chăm sóc chuyên sâu 1 tháng (ở lại cùng)": "monthly-livein",
  "Gói chăm sóc trọn tháng (ở lại cùng gia đình)": "monthly-livein",
  "Đồng hành & hỗ trợ sinh hoạt tiết kiệm": "budget-hourly",
  "Đưa đón & hỗ trợ tái khám bệnh viện (1 buổi)": "hospital-escort",
};

/** Các file ảnh trong một thư mục con: tên không đuôi → đường dẫn trên web */
function listImages(folder: string): Map<string, string> {
  const dir = path.join(IMAGES, folder);
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp|svg)$/i.test(f))
      .sort()
      .map((f) => [path.parse(f).name, `/images/${folder}/${f}`]),
  );
}

/** Chỉ thay khi tìm được ảnh mới và ô đang trống hoặc đang dùng ảnh trong dự án */
const shouldSet = (current: string | null, next: string | undefined): next is string =>
  !!next && next !== current && (!current || current.startsWith("/images/"));

export async function assignImages(prisma: PrismaClient, dryRun = false) {
  const serviceImages = listImages("services");
  const providerImages = listImages("providers");
  const caregiverImages = listImages("caregivers");
  const done = { services: 0, logos: 0, covers: 0, caregivers: 0 };

  for (const s of await prisma.service.findMany({ select: { id: true, name: true, imageUrl: true, category: { select: { slug: true } } } })) {
    const next = serviceImages.get(SERVICE_FILES[s.name] ?? "") ?? serviceImages.get(s.category.slug);
    if (!shouldSet(s.imageUrl, next)) continue;
    if (!dryRun) await prisma.service.update({ where: { id: s.id }, data: { imageUrl: next } });
    done.services++;
  }

  for (const p of await prisma.provider.findMany({ select: { id: true, slug: true, logoUrl: true, coverImageUrl: true } })) {
    const logo = providerImages.get(`${p.slug}-logo`);
    const cover = providerImages.get(`${p.slug}-cover`) ?? providerImages.get("cover");
    const data: { logoUrl?: string; coverImageUrl?: string } = {};
    if (shouldSet(p.logoUrl, logo)) data.logoUrl = logo;
    if (shouldSet(p.coverImageUrl, cover)) data.coverImageUrl = cover;
    if (data.logoUrl) done.logos++;
    if (data.coverImageUrl) done.covers++;
    if (!dryRun && Object.keys(data).length > 0) await prisma.provider.update({ where: { id: p.id }, data });
  }

  // Nhân viên: chia lần lượt ảnh nam-*, nu-* theo giới tính, thứ tự cố định để chạy lại không đổi
  const pools: Record<string, string[]> = { MALE: [], FEMALE: [] };
  for (const [name, url] of caregiverImages) {
    if (name.startsWith("nam-")) pools.MALE.push(url);
    else if (name.startsWith("nu-")) pools.FEMALE.push(url);
  }
  const used: Record<string, number> = { MALE: 0, FEMALE: 0 };
  const caregivers = await prisma.caregiver.findMany({
    select: { id: true, gender: true, avatarUrl: true },
    orderBy: [{ providerId: "asc" }, { id: "asc" }],
  });
  for (const c of caregivers) {
    const pool = pools[c.gender ?? ""];
    if (!pool?.length) continue;
    const next = pool[used[c.gender!]++ % pool.length];
    if (!shouldSet(c.avatarUrl, next)) continue;
    if (!dryRun) await prisma.caregiver.update({ where: { id: c.id }, data: { avatarUrl: next } });
    done.caregivers++;
  }

  console.log(
    `${dryRun ? "[Xem trước] Sẽ gán" : "Đã gán"} ảnh: ${done.services} gói, ${done.logos} logo, ${done.covers} ảnh bìa, ${done.caregivers} nhân viên`,
  );
  return done;
}
