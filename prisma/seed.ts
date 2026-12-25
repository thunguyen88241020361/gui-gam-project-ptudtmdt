/* eslint-disable no-console */
// Seed dữ liệu mẫu cho database dev (PROJECT_SPEC mục 8).
// Chạy: npx prisma db seed   (XÓA toàn bộ dữ liệu cũ rồi nạp lại — chỉ dùng cho database dev)
//
// Nguồn: docs/mock_data.json (loại dịch vụ, 5 đơn vị, 10 gói, 12 nhân viên) + dữ liệu sinh thêm
// cho đủ ~10 đơn vị ở TP.HCM, ~45 nhân viên, đơn/lịch đặt/đánh giá mẫu, mã giảm giá.
// Thời gian (khuyến mãi, lịch đặt) tính tương đối theo lúc chạy seed để dữ liệu luôn "đang diễn ra".

import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_SETTINGS, SETTING_DESCRIPTIONS } from "../src/lib/settings";
import { computeCommission, computeEndAt, computeLine } from "../src/lib/pricing";
import { fromVnLocal, toVnDateInput } from "../src/lib/format";
import { assignImages } from "./assign-images";

const prisma = new PrismaClient();
const ROOT = path.resolve(__dirname, "..");
const DEMO_PASSWORD = "Demo@123";

type Mock = {
  service_categories: any[];
  commission_rules: any[];
  providers: any[];
  services: any[];
  caregivers: any[];
  caregiver_services: { caregiver_id: string; service_id: string }[];
  caregiver_weekly_availability: { caregiver_id: string; weekday: number; start_time: string; end_time: string }[];
};

function loadMock(): Mock {
  const candidates = [path.join(ROOT, "docs/mock_data.json"), path.join(ROOT, "mock_data.json")];
  const file = candidates.find((f) => existsSync(f));
  if (!file) throw new Error("Không tìm thấy docs/mock_data.json");
  return JSON.parse(readFileSync(file, "utf-8"));
}

/** Ảnh trong dữ liệu mẫu chỉ giữ lại nếu file thật sự có trong public/ */
function img(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return existsSync(path.join(ROOT, "public", url)) ? url : null;
}

/** Mã trong mock không phải UUID hợp lệ → ánh xạ sang UUID mới */
const idMap = new Map<string, string>();
const uid = (mockId: string) => {
  if (!idMap.has(mockId)) idMap.set(mockId, randomUUID());
  return idMap.get(mockId)!;
};

const time = (hhmm: string) => new Date(`1970-01-01T${hhmm.length === 5 ? `${hhmm}:00` : hhmm}Z`);
const NOW = new Date();
const days = (n: number) => new Date(NOW.getTime() + n * 86_400_000);
/** Ngày cách hôm nay n ngày, giờ hh:mm theo giờ VN */
const vnAt = (dayOffset: number, hhmm: string) => fromVnLocal(toVnDateInput(days(dayOffset)), hhmm);

// Dữ liệu sinh thêm ------------------------------------------------------------

const EXTRA_PROVIDERS = [
  {
    key: "p6", name: "Phúc Lộc Senior Care", slug: "phuc-loc-senior-care", status: "APPROVED", insurance: true,
    desc: "Đội ngũ điều dưỡng giàu kinh nghiệm, chuyên chăm sóc người cao tuổi mắc bệnh mạn tính tại nhà khu vực trung tâm TP.HCM.",
    address: "25 Lê Văn Sỹ, Phường Phú Nhuận, TP.HCM", areas: ["27073", "27004", "26968", "26983", "26929"],
  },
  {
    key: "p7", name: "Hiền Hòa Homecare", slug: "hien-hoa-homecare", status: "APPROVED", insurance: false,
    desc: "Dịch vụ bầu bạn, hỗ trợ sinh hoạt và nấu ăn dinh dưỡng cho Ông, Bà với chi phí hợp lý.",
    address: "88 Quang Trung, Phường Gò Vấp, TP.HCM", areas: ["26884", "26929", "27004"],
  },
  {
    key: "p8", name: "Thiên Ân Điều Dưỡng Tại Nhà", slug: "thien-an-dieu-duong", status: "APPROVED", insurance: true,
    desc: "Chăm sóc người bệnh sau phẫu thuật, thay băng, chăm sóc vết thương và theo dõi sinh hiệu bởi điều dưỡng có chứng chỉ hành nghề.",
    address: "210 Võ Văn Ngân, Phường Thủ Đức, TP.HCM", areas: ["26824", "26800", "26809", "27094"],
  },
  {
    key: "p9", name: "Vạn An Chăm Sóc Tại Nhà", slug: "van-an-cham-soc", status: "APPROVED", insurance: false,
    desc: "Gói chăm sóc dài hạn theo tháng, nhân viên ở lại cùng gia đình, có quản lý ca theo dõi định kỳ.",
    address: "15 Hậu Giang, Phường Bình Tây, TP.HCM", areas: ["79"],
  },
  {
    key: "p10", name: "Ngọc Lan Elderly Care", slug: "ngoc-lan-elderly-care", status: "APPROVED", insurance: true,
    desc: "Vật lý trị liệu, phục hồi chức năng sau tai biến và chăm sóc người cao tuổi theo giờ tại nhà.",
    address: "47 Nguyễn Tri Phương, Phường Diên Hồng, TP.HCM", areas: ["27169", "27190", "27343", "27367", "27154"],
  },
  {
    key: "p11", name: "Hạnh Phúc Care", slug: "hanh-phuc-care", status: "PENDING", insurance: false,
    desc: "Đơn vị mới đăng ký, cung cấp dịch vụ chăm sóc người cao tuổi theo giờ.",
    address: "12 Phan Xích Long, Phường Phú Nhuận, TP.HCM", areas: ["27073"],
  },
  {
    key: "p12", name: "An Nhiên Home Nursing", slug: "an-nhien-home-nursing", status: "PENDING", insurance: true,
    desc: "Điều dưỡng tại nhà, chăm sóc người bệnh nằm lâu.",
    address: "300 Cộng Hòa, Phường Tân Bình, TP.HCM", areas: ["27004", "26968"],
  },
  {
    key: "p13", name: "Minh Khang Health", slug: "minh-khang-health", status: "REJECTED", insurance: false,
    desc: "Dịch vụ chăm sóc sức khỏe tại nhà.", rejection: "Giấy phép kinh doanh chưa rõ ràng, vui lòng bổ sung bản scan có dấu đỏ.",
    address: "5 Trần Hưng Đạo, Phường Cầu Ông Lãnh, TP.HCM", areas: ["26758"],
  },
];

const EXTRA_SERVICES: Record<string, { cat: number; name: string; unit: string; price: number; sale?: number; flash?: boolean; dur?: number; min?: number; max?: number; features: string[] }[]> = {
  p6: [
    { cat: 1, name: "Chăm sóc người cao tuổi theo giờ (điều dưỡng)", unit: "HOUR", price: 105000, sale: 89000, flash: true, min: 2, max: 8, features: ["Đo chỉ số sinh tồn", "Nhắc uống thuốc đúng giờ", "Hỗ trợ tắm gội", "Báo cáo hình ảnh cuối ca"] },
    { cat: 2, name: "Chăm sóc người bệnh tiểu đường (ca 4 giờ)", unit: "SESSION", price: 420000, dur: 240, features: ["Đo đường huyết", "Tiêm insulin theo chỉ định", "Hướng dẫn chế độ ăn"] },
  ],
  p7: [
    { cat: 1, name: "Bầu bạn & hỗ trợ sinh hoạt theo giờ", unit: "HOUR", price: 70000, min: 3, max: 10, features: ["Trò chuyện, đọc báo", "Hỗ trợ đi lại", "Nấu ăn"] },
    { cat: 1, name: "Nấu ăn dinh dưỡng cho người cao tuổi", unit: "HOUR", price: 80000, sale: 72000, min: 2, max: 6, features: ["Nấu ăn", "Lên thực đơn theo bệnh lý", "Dọn dẹp bếp"] },
  ],
  p8: [
    { cat: 2, name: "Thay băng, chăm sóc vết thương tại nhà (1 lượt)", unit: "VISIT", price: 250000, dur: 60, features: ["Thay băng vô khuẩn", "Theo dõi vết thương", "Báo cáo cho gia đình"] },
    { cat: 2, name: "Chăm sóc người bệnh sau mổ theo giờ", unit: "HOUR", price: 125000, sale: 110000, flash: true, min: 4, max: 12, features: ["Đo chỉ số sinh tồn", "Hỗ trợ vệ sinh", "Theo dõi vết mổ", "Nhắc uống thuốc đúng giờ"] },
  ],
  p9: [
    { cat: 4, name: "Gói chăm sóc trọn tháng (ở lại cùng gia đình)", unit: "MONTH", price: 15500000, sale: 14200000, min: 1, max: 6, features: ["Ở lại 24/7", "Nấu ăn", "Hỗ trợ tắm gội", "Báo cáo tuần"] },
    { cat: 1, name: "Chăm sóc ban ngày theo giờ", unit: "HOUR", price: 88000, min: 4, max: 10, features: ["Hỗ trợ sinh hoạt", "Nhắc uống thuốc đúng giờ", "Trò chuyện"] },
  ],
  p10: [
    { cat: 3, name: "Vật lý trị liệu sau tai biến (1 lượt)", unit: "VISIT", price: 380000, sale: 330000, dur: 90, features: ["Tập vận động", "Xoa bóp bấm huyệt", "Hướng dẫn bài tập tại nhà"] },
    { cat: 1, name: "Chăm sóc cơ bản theo giờ", unit: "HOUR", price: 90000, min: 2, max: 8, features: ["Hỗ trợ tắm gội", "Đo chỉ số sinh tồn", "Nhắc uống thuốc đúng giờ"] },
  ],
  p11: [{ cat: 1, name: "Chăm sóc theo giờ", unit: "HOUR", price: 85000, min: 2, max: 8, features: ["Hỗ trợ sinh hoạt"] }],
  p12: [{ cat: 2, name: "Điều dưỡng tại nhà (ca 4 giờ)", unit: "SESSION", price: 400000, dur: 240, features: ["Thay băng", "Đo chỉ số sinh tồn"] }],
  p13: [{ cat: 1, name: "Chăm sóc theo giờ", unit: "HOUR", price: 80000, min: 2, max: 8, features: ["Hỗ trợ sinh hoạt"] }],
};

const FIRST_F = ["Nguyễn Thị", "Trần Thị", "Lê Thị", "Phạm Thị", "Huỳnh Thị", "Võ Thị", "Đặng Thị", "Bùi Thị", "Đỗ Thị", "Hồ Thị"];
const FIRST_M = ["Nguyễn Văn", "Trần Văn", "Lê Văn", "Phạm Minh", "Huỳnh Quốc", "Võ Thanh", "Đặng Hữu"];
const LAST_F = ["Hoa", "Lan", "Hạnh", "Ngọc Ánh", "Thu Trang", "Kim Liên", "Mỹ Linh", "Bích Ngọc", "Thanh Hương", "Phương Thảo", "Hồng Vân", "Diệu Hiền", "Tuyết Mai", "Kim Chi", "Ngọc Hân"];
const LAST_M = ["Hùng", "Phúc", "Tài", "Khang", "Thịnh", "Đức", "Long", "Nam"];
const SKILLS = ["Đo huyết áp", "Đo đường huyết", "Hỗ trợ vận động", "Nấu ăn dinh dưỡng", "Chăm sóc vết thương", "Xoa bóp", "Tâm lý người cao tuổi", "Hỗ trợ tắm gội", "Chăm sóc người nằm lâu"];
const CERTS = ["Chứng chỉ Điều dưỡng đa khoa", "Sơ cấp cứu Chữ Thập Đỏ", "Chứng chỉ Hộ lý", "Chứng chỉ Chăm sóc người cao tuổi", "Chứng chỉ Kỹ thuật viên Vật lý trị liệu"];

const CUSTOMERS = [
  { email: "khachhang@demo.vn", name: "Nguyễn Minh Anh", phone: "0901234567" },
  { email: "tranthuha@demo.vn", name: "Trần Thu Hà", phone: "0912345678" },
  { email: "lequocbao@demo.vn", name: "Lê Quốc Bảo", phone: "0987654321" },
  { email: "phamngoclinh@demo.vn", name: "Phạm Ngọc Linh", phone: "0934567890" },
  { email: "vohoangnam@demo.vn", name: "Võ Hoàng Nam", phone: "0978123456" },
  { email: "dangmyduyen@demo.vn", name: "Đặng Mỹ Duyên", phone: "0909876543" },
];

const PROVIDER_COMMENTS = [
  "Nhân viên đúng giờ, chu đáo, gia đình rất yên tâm.",
  "Đơn vị hỗ trợ nhiệt tình, báo cáo cuối ca rõ ràng.",
  "Dịch vụ tốt, giá hợp lý. Sẽ đặt lại.",
  "Mẹ tôi rất quý cô nhân viên, cảm ơn đơn vị.",
  "Liên hệ nhanh, sắp xếp nhân viên phù hợp.",
  "Ổn, nhưng mong đơn vị xác nhận lịch sớm hơn.",
];
const CAREGIVER_COMMENTS = [
  "Cô rất nhẹ nhàng, kiên nhẫn với Bà.",
  "Anh làm việc cẩn thận, chuyên môn tốt.",
  "Nhân viên vui vẻ, trò chuyện cùng Ông cả buổi.",
  "Chăm sóc kỹ, nhắc thuốc đúng giờ.",
  "Tạm ổn, cần chủ động hơn một chút.",
];

// --------------------------------------------------------------------------------

async function clearAll() {
  // Xóa theo thứ tự phụ thuộc khóa ngoại
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.bookingStatusHistory.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.providerPayout.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.voucher.deleteMany();
  await prisma.commissionRule.deleteMany();
  await prisma.caregiverWeeklyAvailability.deleteMany();
  await prisma.caregiverService.deleteMany();
  await prisma.caregiver.deleteMany();
  await prisma.service.deleteMany();
  await prisma.providerServiceArea.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();
}

async function seedAdministrativeUnits() {
  const count = await prisma.administrativeUnit.count();
  if (count > 0) return; // chỉ nạp 1 lần
  const data = JSON.parse(readFileSync(path.join(__dirname, "data/administrative-units.json"), "utf-8"));
  const rows: [string, string, string, string | null][] = data.rows;
  // Nạp tỉnh trước (phường/xã trỏ lên tỉnh)
  const sorted = [...rows.filter((r) => r[2] === "PROVINCE"), ...rows.filter((r) => r[2] !== "PROVINCE")];
  for (let i = 0; i < sorted.length; i += 1000) {
    await prisma.administrativeUnit.createMany({
      data: sorted.slice(i, i + 1000).map(([code, name, level, parentCode]) => ({ code, name, level, parentCode })),
    });
  }
  console.log(`  đơn vị hành chính: ${rows.length}`);
}

async function main() {
  const mock = loadMock();
  console.log("Xóa dữ liệu cũ…");
  await clearAll();

  console.log("Nạp dữ liệu…");
  await prisma.systemSetting.createMany({
    data: Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
      key,
      value: value as Prisma.InputJsonValue,
      description: SETTING_DESCRIPTIONS[key as keyof typeof DEFAULT_SETTINGS],
    })),
  });
  await seedAdministrativeUnits();

  // --- Tài khoản ---
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const admin = await prisma.user.create({
    data: { email: "admin@demo.vn", passwordHash, fullName: "Quản trị Gửi Gắm", phone: "0280000000", role: "ADMIN" },
  });
  const customers = [];
  for (const c of CUSTOMERS) {
    customers.push(
      await prisma.user.create({
        data: { email: c.email, passwordHash, fullName: c.name, phone: c.phone, role: "CUSTOMER" },
      }),
    );
  }
  await prisma.user.create({
    data: {
      email: "khoa@demo.vn", passwordHash, fullName: "Khách Bị Khóa", phone: "0900000000", role: "CUSTOMER",
      status: "LOCKED", lockedReason: "Nhiều lần hủy lịch không lý do",
    },
  });

  // --- Loại dịch vụ, hoa hồng ---
  const catByIndex: string[] = [];
  for (const c of mock.service_categories) {
    const id = uid(c.id);
    catByIndex[c.sort_order] = id;
    await prisma.serviceCategory.create({
      data: {
        id, name: c.name, slug: c.slug, description: c.description, iconUrl: img(c.icon_url),
        sortOrder: c.sort_order, isActive: c.is_active,
      },
    });
  }
  const rule = mock.commission_rules[0];
  const commissionRule = await prisma.commissionRule.create({
    data: {
      id: uid(rule.id), name: rule.name, calcType: rule.calc_type, rateValue: rule.rate_value,
      effectiveFrom: new Date(rule.effective_from), isActive: true,
    },
  });

  // --- Đơn vị ---
  type P = { id: string; key: string; name: string; status: string };
  const providers: P[] = [];
  for (const [i, p] of mock.providers.entries()) {
    const owner = await prisma.user.create({
      data: {
        email: i === 0 ? "doitac@demo.vn" : `doitac${i + 1}@demo.vn`, passwordHash,
        fullName: `Quản lý ${p.name.split(" - ")[0]}`, phone: p.phone, role: "PROVIDER",
      },
    });
    const id = uid(p.id);
    await prisma.provider.create({
      data: {
        id, ownerUserId: owner.id, name: p.name, slug: p.slug, logoUrl: img(p.logo_url), coverImageUrl: img(p.cover_image_url),
        description: p.description, phone: p.phone, email: p.email, headOfficeAddress: p.head_office_address,
        provinceCode: p.province_code, cancellationPolicy: p.cancellation_policy, hasInsurance: p.has_insurance,
        bankName: p.bank_name, bankAccountNumber: p.bank_account_number, bankAccountName: p.bank_account_name,
        status: p.status, approvedAt: days(-50), approvedBy: admin.id,
      },
    });
    // Đơn vị trong mock phục vụ toàn TP.HCM, trừ 2 đơn vị phục vụ một số phường
    const areas = i === 2 ? ["27073", "27004", "26929", "26884"] : i === 4 ? ["26737", "26740", "26743", "27154", "27139"] : ["79"];
    await prisma.providerServiceArea.createMany({ data: areas.map((areaCode) => ({ providerId: id, areaCode })) });
    providers.push({ id, key: `p${i + 1}`, name: p.name, status: p.status });
  }
  for (const [i, p] of EXTRA_PROVIDERS.entries()) {
    const owner = await prisma.user.create({
      data: {
        email: `doitac${mock.providers.length + i + 1}@demo.vn`, passwordHash, fullName: `Quản lý ${p.name}`,
        phone: `09${String(10000000 + i * 1234567).slice(0, 8)}`, role: "PROVIDER",
      },
    });
    const id = randomUUID();
    await prisma.provider.create({
      data: {
        id, ownerUserId: owner.id, name: p.name, slug: p.slug, description: p.desc,
        phone: `028${String(38000000 + i * 111111).slice(0, 8)}`, email: `lienhe@${p.slug.replace(/-/g, "")}.vn`,
        headOfficeAddress: p.address, provinceCode: "79",
        cancellationPolicy: "Hủy trước giờ bắt đầu từ 24 giờ được hoàn 100%, muộn hơn hoàn 50%.",
        hasInsurance: p.insurance, bankName: "Techcombank", bankAccountNumber: `1903${String(1000000 + i * 7919)}`,
        bankAccountName: p.name.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/Đ/g, "D"),
        status: p.status,
        rejectionReason: p.status === "REJECTED" ? (p as any).rejection : null,
        approvedAt: p.status === "APPROVED" ? days(-30 + i) : null,
        approvedBy: p.status === "APPROVED" ? admin.id : null,
        createdAt: p.status === "PENDING" ? days(-1 - i) : days(-60),
      },
    });
    await prisma.providerServiceArea.createMany({ data: p.areas.map((areaCode) => ({ providerId: id, areaCode })) });
    providers.push({ id, key: p.key, name: p.name, status: p.status });
  }
  const providerByKey = new Map(providers.map((p) => [p.key, p]));

  // --- Gói dịch vụ (khuyến mãi tính tương đối theo hôm nay) ---
  type S = { id: string; providerId: string; categoryId: string; pricingUnit: string; durationMinutes: number | null; price: number; salePrice: number | null; saleStartsAt: Date | null; saleEndsAt: Date | null; minQuantity: number; maxQuantity: number | null; name: string };
  const services: S[] = [];
  for (const [i, s] of mock.services.entries()) {
    const onSale = s.sale_price != null;
    const data = {
      id: uid(s.id), providerId: uid(s.provider_id), categoryId: uid(s.category_id), name: s.name, description: s.description,
      imageUrl: img(s.image_url), includedFeatures: s.included_features, pricingUnit: s.pricing_unit, price: s.price,
      durationMinutes: s.duration_minutes, minQuantity: s.min_quantity, maxQuantity: s.max_quantity,
      salePrice: s.sale_price, saleStartsAt: onSale ? days(-3) : null,
      saleEndsAt: onSale ? (s.is_flash_sale ? days(1.5) : days(10 + i)) : null,
      isFlashSale: s.is_flash_sale, status: s.status,
    };
    await prisma.service.create({ data });
    services.push(data);
  }
  for (const [key, list] of Object.entries(EXTRA_SERVICES)) {
    const provider = providerByKey.get(key)!;
    for (const [i, s] of list.entries()) {
      const data = {
        id: randomUUID(), providerId: provider.id, categoryId: catByIndex[s.cat], name: s.name,
        description: `${s.name} do ${provider.name} cung cấp.`, imageUrl: null, includedFeatures: s.features,
        pricingUnit: s.unit, price: s.price, durationMinutes: s.dur ?? null, minQuantity: s.min ?? 1, maxQuantity: s.unit === "HOUR" || s.unit === "MONTH" ? s.max ?? null : 1,
        salePrice: s.sale ?? null, saleStartsAt: s.sale ? days(-2) : null,
        saleEndsAt: s.sale ? (s.flash ? days(1 + i * 0.5) : days(14)) : null,
        isFlashSale: !!s.flash, status: "ACTIVE",
      };
      await prisma.service.create({ data });
      services.push(data);
    }
  }

  // --- Nhân viên ---
  type C = { id: string; providerId: string };
  const caregivers: C[] = [];
  for (const c of mock.caregivers) {
    const id = uid(c.id);
    await prisma.caregiver.create({
      data: {
        id, providerId: uid(c.provider_id), fullName: c.full_name, avatarUrl: img(c.avatar_url), gender: c.gender,
        birthYear: c.birth_year, yearsExperience: c.years_experience, bio: c.bio, skills: c.skills,
        certificates: c.certificates, phone: c.phone, status: c.status,
      },
    });
    caregivers.push({ id, providerId: uid(c.provider_id) });
  }
  await prisma.caregiverService.createMany({
    data: mock.caregiver_services.map((cs) => ({ caregiverId: uid(cs.caregiver_id), serviceId: uid(cs.service_id) })),
  });
  await prisma.caregiverWeeklyAvailability.createMany({
    data: mock.caregiver_weekly_availability.map((a) => ({
      caregiverId: uid(a.caregiver_id), weekday: a.weekday, startTime: time(a.start_time), endTime: time(a.end_time),
    })),
  });
  // Nhân viên trong mock chưa có lịch rảnh → T2–T7 07:00–19:00
  const withAvail = new Set(mock.caregiver_weekly_availability.map((a) => uid(a.caregiver_id)));
  for (const c of caregivers.filter((c) => !withAvail.has(c.id))) {
    await prisma.caregiverWeeklyAvailability.createMany({
      data: [1, 2, 3, 4, 5, 6].map((weekday) => ({ caregiverId: c.id, weekday, startTime: time("07:00"), endTime: time("19:00") })),
    });
  }

  // Sinh thêm nhân viên cho đủ ~45: mỗi đơn vị đã duyệt có 4–5 người
  let n = 0;
  for (const p of providers.filter((p) => p.status === "APPROVED")) {
    const existing = caregivers.filter((c) => c.providerId === p.id).length;
    const target = existing >= 3 ? 4 : 5;
    const pServices = services.filter((s) => s.providerId === p.id);
    for (let k = existing; k < target; k++, n++) {
      const female = n % 4 !== 3;
      const fullName = female
        ? `${FIRST_F[n % FIRST_F.length]} ${LAST_F[n % LAST_F.length]}`
        : `${FIRST_M[n % FIRST_M.length]} ${LAST_M[n % LAST_M.length]}`;
      const id = randomUUID();
      await prisma.caregiver.create({
        data: {
          id, providerId: p.id, fullName, gender: female ? "FEMALE" : "MALE", birthYear: 1972 + (n * 7) % 26,
          yearsExperience: 1 + (n * 3) % 12,
          bio: `${fullName} có ${1 + (n * 3) % 12} năm kinh nghiệm chăm sóc người cao tuổi, tận tâm và kiên nhẫn.`,
          skills: [SKILLS[n % SKILLS.length], SKILLS[(n + 3) % SKILLS.length], SKILLS[(n + 5) % SKILLS.length]],
          certificates: [CERTS[n % CERTS.length], CERTS[(n + 1) % CERTS.length]],
          phone: `09${String(20000000 + n * 1371).slice(0, 8)}`, status: n % 17 === 16 ? "INACTIVE" : "ACTIVE",
        },
      });
      caregivers.push({ id, providerId: p.id });
      await prisma.caregiverService.createMany({ data: pServices.map((s) => ({ caregiverId: id, serviceId: s.id })) });
      const shift = n % 3 === 0 ? ["06:30", "15:30"] : n % 3 === 1 ? ["08:00", "20:00"] : ["07:00", "18:00"];
      const weekdays = n % 2 === 0 ? [1, 2, 3, 4, 5, 6] : [0, 1, 3, 5, 6];
      await prisma.caregiverWeeklyAvailability.createMany({
        data: weekdays.map((weekday) => ({ caregiverId: id, weekday, startTime: time(shift[0]), endTime: time(shift[1]) })),
      });
    }
  }
  // Mỗi gói đều có ít nhất 1 nhân viên làm được
  for (const s of services) {
    const has = await prisma.caregiverService.count({ where: { serviceId: s.id } });
    if (has === 0) {
      const cg = caregivers.find((c) => c.providerId === s.providerId);
      if (cg) await prisma.caregiverService.create({ data: { caregiverId: cg.id, serviceId: s.id } });
    }
  }
  const caregiverServiceRows = await prisma.caregiverService.findMany({ where: { caregiver: { status: "ACTIVE" } } });

  // --- Mã giảm giá ---
  await prisma.voucher.createMany({
    data: [
      { code: "CHAOBAN50K", name: "Giảm 50.000đ cho đơn từ 300.000đ", discountType: "FIXED", discountValue: 50000, minOrderAmount: 300000, usageLimitTotal: 500, usageLimitPerUser: 1, startsAt: days(-30), endsAt: days(60), createdBy: admin.id },
      { code: "GIAM10", name: "Giảm 10% tối đa 100.000đ", discountType: "PERCENT", discountValue: 10, maxDiscountAmount: 100000, minOrderAmount: 200000, usageLimitTotal: null, usageLimitPerUser: 3, startsAt: days(-10), endsAt: days(30), createdBy: admin.id },
      { code: "TAMAN20", name: "Giảm 20% tối đa 200.000đ cho Tâm An Care", discountType: "PERCENT", discountValue: 20, maxDiscountAmount: 200000, minOrderAmount: 500000, providerId: providers[0].id, usageLimitTotal: 100, usageLimitPerUser: 1, startsAt: days(-5), endsAt: days(25), createdBy: admin.id },
      { code: "THANG12", name: "Giảm 300.000đ cho gói tháng", discountType: "FIXED", discountValue: 300000, minOrderAmount: 10000000, usageLimitTotal: 50, usageLimitPerUser: 1, startsAt: days(-15), endsAt: days(15), createdBy: admin.id },
      { code: "HETHAN", name: "Mã đã hết hạn (để thử)", discountType: "FIXED", discountValue: 30000, minOrderAmount: 0, usageLimitTotal: 100, usageLimitPerUser: 1, startsAt: days(-60), endsAt: days(-1), createdBy: admin.id },
    ],
  });

  // --- Đơn và lịch đặt ---
  const usedSlots = new Set<string>(); // caregiverId|ngày → tránh trùng lịch
  let orderSeq = 0;
  const serviceById = new Map(services.map((s) => [s.id, s]));

  async function createOrder(opts: {
    customerId: string;
    serviceId: string;
    dayOffset: number;
    status: "COMPLETED" | "CONFIRMED" | "PENDING" | "CANCELLED" | "REJECTED" | "EXPIRED" | "PENDING_PAYMENT";
    review?: boolean;
    withCaregiver?: boolean;
  }) {
    const s = serviceById.get(opts.serviceId)!;
    const candidates = caregiverServiceRows.filter((r) => r.serviceId === s.id).map((r) => r.caregiverId);
    let caregiverId: string | null = null;
    let dayOffset = opts.dayOffset;
    // Gói theo tháng kéo dài cả tháng: lịch đã hoàn thành phải bắt đầu sớm hơn để kết thúc trước hiện tại
    if (opts.status === "COMPLETED" && s.pricingUnit === "MONTH") dayOffset -= 32;
    if (opts.withCaregiver !== false && candidates.length) {
      for (let tries = 0; tries < 30 && !caregiverId; tries++) {
        const cg = candidates[(orderSeq + tries) % candidates.length];
        const key = `${cg}|${dayOffset}`;
        if (!usedSlots.has(key)) {
          caregiverId = cg;
          usedSlots.add(key);
        } else if (tries % candidates.length === candidates.length - 1) dayOffset += opts.dayOffset < 0 ? -1 : 1;
      }
    }
    orderSeq++;
    const quantity = s.pricingUnit === "HOUR" ? Math.max(s.minQuantity, 4) : 1;
    const startAt = vnAt(dayOffset, s.pricingUnit === "MONTH" ? "08:00" : "08:00");
    const endAt = computeEndAt(startAt, s.pricingUnit, quantity, s.durationMinutes);
    // MONTH chiếm lịch cả tháng → không dùng nhân viên đó cho các ngày khác trong seed
    if (s.pricingUnit === "MONTH" && caregiverId) for (let d = 0; d < 31 * quantity; d++) usedSlots.add(`${caregiverId}|${dayOffset + d}`);
    const blockedUntil = new Date(endAt.getTime() + 30 * 60_000);
    // Lịch chờ xác nhận/chờ thanh toán phải vừa tạo (nếu không sẽ bị tự hết hạn/từ chối)
    const createdAt = ["PENDING", "PENDING_PAYMENT"].includes(opts.status)
      ? new Date(NOW.getTime() - 2 * 3_600_000)
      : new Date(Math.min(startAt.getTime() - 3 * 86_400_000, NOW.getTime() - 3_600_000));
    const line = computeLine(s, quantity, createdAt);
    const commissionAmount = computeCommission("PERCENT", 10, line.subtotalAmount);
    const orderCode = `GG${toVnDateInput(createdAt).slice(2).replace(/-/g, "")}-${String(orderSeq).padStart(4, "0").replace(/0/g, "X")}`;
    const isPaid = !["EXPIRED", "PENDING_PAYMENT"].includes(opts.status);
    const voucherDiscount = orderSeq % 5 === 0 && line.subtotalAmount >= 300000 ? 50000 : 0;
    const totalAmount = line.subtotalAmount - voucherDiscount;
    const refund =
      opts.status === "REJECTED" ? totalAmount : opts.status === "CANCELLED" ? Math.floor(totalAmount * (orderSeq % 2 ? 1 : 0.5)) : 0;
    const paymentStatus =
      opts.status === "EXPIRED" ? "EXPIRED" : opts.status === "PENDING_PAYMENT" ? "UNPAID" : refund === 0 ? "PAID" : refund === totalAmount ? "REFUNDED" : "PARTIALLY_REFUNDED";
    const paymentExpiresAt =
      opts.status === "PENDING_PAYMENT" ? new Date(NOW.getTime() + 10 * 60_000) : new Date(createdAt.getTime() + 15 * 60_000);
    const order = await prisma.order.create({
      data: {
        orderCode, customerId: opts.customerId, providerId: s.providerId, paymentStatus,
        recipientName: ["Bà Nguyễn Thị Lành", "Ông Trần Văn Phúc", "Bà Lê Thị Hoa", "Ông Phạm Văn Sáu"][orderSeq % 4],
        recipientBirthYear: 1940 + (orderSeq % 15), recipientGender: orderSeq % 2 ? "MALE" : "FEMALE",
        recipientMobilityLevel: ["INDEPENDENT", "ASSISTED", "BEDRIDDEN"][orderSeq % 3],
        recipientMedicalNotes: orderSeq % 2 ? "Cao huyết áp, uống thuốc buổi sáng." : null,
        provinceCode: "79", wardCode: "27073", streetAddress: `${10 + orderSeq} Phan Đình Phùng`,
        fullAddress: `${10 + orderSeq} Phan Đình Phùng, Phường Phú Nhuận, Thành phố Hồ Chí Minh`,
        contactName: CUSTOMERS[orderSeq % CUSTOMERS.length].name, contactPhone: CUSTOMERS[orderSeq % CUSTOMERS.length].phone,
        listAmount: line.listAmount, saleDiscountAmount: line.saleDiscountAmount,
        voucherCode: voucherDiscount ? "CHAOBAN50K" : null, voucherDiscountAmount: voucherDiscount, totalAmount,
        freeCancelHours: 24, lateCancelRefundPercent: 50, paymentExpiresAt,
        paidAt: isPaid ? new Date(createdAt.getTime() + 5 * 60_000) : null, refundedAmount: refund,
        createdAt,
      },
    });
    if (voucherDiscount) {
      const v = await prisma.voucher.findUnique({ where: { code: "CHAOBAN50K" } });
      await prisma.order.update({ where: { id: order.id }, data: { voucherId: v!.id } });
    }
    const effectiveCaregiver = opts.status === "PENDING" && orderSeq % 2 === 0 ? null : caregiverId;
    const booking = await prisma.booking.create({
      data: {
        bookingCode: `${orderCode}-1`, orderId: order.id, customerId: opts.customerId, providerId: s.providerId,
        serviceId: s.id, caregiverId: effectiveCaregiver, serviceName: s.name, pricingUnit: s.pricingUnit,
        listUnitPrice: line.listUnitPrice, unitPrice: line.unitPrice, quantity, subtotalAmount: line.subtotalAmount,
        saleDiscountAmount: line.saleDiscountAmount, voucherDiscountAmount: voucherDiscount, totalAmount,
        startAt, endAt, blockedUntil, status: opts.status, commissionRuleId: commissionRule.id,
        commissionType: "PERCENT", commissionValue: 10, commissionAmount,
        providerPayoutAmount: line.subtotalAmount - commissionAmount, refundAmount: refund,
        confirmedAt: ["CONFIRMED", "COMPLETED"].includes(opts.status) ? new Date(createdAt.getTime() + 3_600_000) : null,
        completedAt: opts.status === "COMPLETED" ? new Date(endAt.getTime() + 30 * 60_000) : null,
        cancelledAt: opts.status === "CANCELLED" ? new Date(createdAt.getTime() + 86_400_000) : null,
        cancelledBy: opts.status === "CANCELLED" ? opts.customerId : null,
        cancelReason: opts.status === "CANCELLED" ? "Gia đình thay đổi kế hoạch" : null,
        rejectReason: opts.status === "REJECTED" ? "Không còn nhân viên phù hợp trong khung giờ này" : null,
        refundedAt: refund ? new Date(createdAt.getTime() + 2 * 86_400_000) : null,
        createdAt,
      },
    });
    // Lịch sử trạng thái
    const path: [string | null, string, string | null][] = [[null, "PENDING_PAYMENT", null]];
    if (opts.status === "EXPIRED") path.push(["PENDING_PAYMENT", "EXPIRED", "Quá hạn thanh toán"]);
    if (isPaid) path.push(["PENDING_PAYMENT", "PENDING", "Thanh toán VNPay thành công"]);
    if (["CONFIRMED", "COMPLETED"].includes(opts.status)) path.push(["PENDING", "CONFIRMED", null]);
    if (opts.status === "COMPLETED") path.push(["CONFIRMED", "COMPLETED", null]);
    if (opts.status === "REJECTED") path.push(["PENDING", "REJECTED", "Không còn nhân viên phù hợp"]);
    if (opts.status === "CANCELLED") path.push(["PENDING", "CANCELLED", "Khách hủy lịch"]);
    const providerOwner = (await prisma.provider.findUnique({ where: { id: s.providerId } }))!.ownerUserId;
    await prisma.bookingStatusHistory.createMany({
      data: path.map(([from, to, note], i) => ({
        bookingId: booking.id, fromStatus: from, toStatus: to, note,
        changedBy: to === "CONFIRMED" || to === "COMPLETED" || to === "REJECTED" ? providerOwner : to === "CANCELLED" ? opts.customerId : null,
        createdAt: new Date(createdAt.getTime() + i * 3_600_000),
      })),
    });
    // Thanh toán / hoàn tiền
    if (isPaid) {
      await prisma.payment.create({
        data: {
          orderId: order.id, gateway: "VNPAY", type: "PAYMENT", amount: totalAmount, status: "SUCCEEDED",
          txnRef: `${orderCode.replace("-", "")}P1`, gatewayTxnNo: String(14000000 + orderSeq), bankCode: "NCB",
          responseCode: "00", paidAt: order.paidAt, createdAt,
        },
      });
    }
    if (refund) {
      await prisma.payment.create({
        data: {
          orderId: order.id, bookingId: booking.id, gateway: "MANUAL", type: "REFUND", amount: refund, status: "SUCCEEDED",
          txnRef: `${orderCode.replace("-", "")}R1`, paidAt: booking.refundedAt, createdAt: booking.refundedAt ?? createdAt,
        },
      });
    }
    // Đánh giá
    if (opts.status === "COMPLETED" && opts.review) {
      const stars = [5, 5, 4, 5, 4, 3, 5][orderSeq % 7];
      await prisma.review.create({
        data: {
          bookingId: booking.id, customerId: opts.customerId, providerId: s.providerId, caregiverId: effectiveCaregiver,
          providerRating: stars, providerComment: PROVIDER_COMMENTS[orderSeq % PROVIDER_COMMENTS.length],
          caregiverRating: effectiveCaregiver ? Math.min(5, stars + (orderSeq % 2)) : null,
          caregiverComment: effectiveCaregiver ? CAREGIVER_COMMENTS[orderSeq % CAREGIVER_COMMENTS.length] : null,
          createdAt: new Date(Math.min(endAt.getTime() + 86_400_000, NOW.getTime() - 3_600_000)),
        },
      });
    }
    return booking;
  }

  const approvedServices = services.filter((s) => providers.find((p) => p.id === s.providerId)?.status === "APPROVED");
  const demo = customers[0];
  const tamAnHourly = services[0].id; // Tâm An – theo giờ

  // Lịch đặt của khách demo (đủ các trạng thái để thử trang 06/18)
  await createOrder({ customerId: demo.id, serviceId: tamAnHourly, dayOffset: -20, status: "COMPLETED", review: true });
  await createOrder({ customerId: demo.id, serviceId: services[4].id, dayOffset: -9, status: "COMPLETED", review: true });
  await createOrder({ customerId: demo.id, serviceId: services[2].id, dayOffset: -3, status: "COMPLETED", review: false });
  await createOrder({ customerId: demo.id, serviceId: tamAnHourly, dayOffset: -5, status: "COMPLETED", review: false });
  await createOrder({ customerId: demo.id, serviceId: services[6].id, dayOffset: -14, status: "COMPLETED", review: false });
  // Quá 30 ngày chưa đánh giá: không còn nút Đánh giá
  await createOrder({ customerId: demo.id, serviceId: services[1].id, dayOffset: -40, status: "COMPLETED", review: false });
  await createOrder({ customerId: demo.id, serviceId: tamAnHourly, dayOffset: 4, status: "CONFIRMED" });
  await createOrder({ customerId: demo.id, serviceId: services[6].id, dayOffset: 6, status: "PENDING" });
  await createOrder({ customerId: demo.id, serviceId: services[1].id, dayOffset: 2, status: "PENDING" });
  await createOrder({ customerId: demo.id, serviceId: services[8].id, dayOffset: 8, status: "CANCELLED" });
  await createOrder({ customerId: demo.id, serviceId: services[5].id, dayOffset: 5, status: "REJECTED" });
  await createOrder({ customerId: demo.id, serviceId: services[2].id, dayOffset: -12, status: "EXPIRED" });

  // Lịch đặt của các khách khác: chủ yếu đã hoàn thành + có đánh giá
  for (let i = 0; i < 70; i++) {
    const customer = customers[1 + (i % (customers.length - 1))];
    const s = approvedServices[(i * 7) % approvedServices.length];
    if (s.pricingUnit === "MONTH" && i % 3 !== 0) continue;
    const status = i % 10 === 9 ? "CONFIRMED" : i % 13 === 12 ? "PENDING" : "COMPLETED";
    const dayOffset = status === "COMPLETED" ? -2 - ((i * 3) % 40) : 3 + (i % 20);
    await createOrder({ customerId: customer.id, serviceId: s.id, dayOffset, status, review: i % 4 !== 3 });
  }
  // Đơn vị demo (Tâm An) có thêm lịch chờ xác nhận để thử trang 08.5
  await createOrder({ customerId: customers[2].id, serviceId: tamAnHourly, dayOffset: 3, status: "PENDING", withCaregiver: false });
  await createOrder({ customerId: customers[3].id, serviceId: services[1].id, dayOffset: 7, status: "PENDING" });

  // --- Tính lại điểm đánh giá và số lượng hoàn thành ---
  for (const p of providers) {
    const agg = await prisma.review.aggregate({ where: { providerId: p.id, isHidden: false }, _avg: { providerRating: true }, _count: { _all: true } });
    const completed = await prisma.booking.count({ where: { providerId: p.id, status: "COMPLETED" } });
    await prisma.provider.update({
      where: { id: p.id },
      data: { ratingAvg: Math.round((agg._avg.providerRating ?? 0) * 10) / 10, ratingCount: agg._count._all, completedBookingCount: completed },
    });
  }
  for (const c of caregivers) {
    const agg = await prisma.review.aggregate({ where: { caregiverId: c.id, isHidden: false, caregiverRating: { not: null } }, _avg: { caregiverRating: true }, _count: { caregiverRating: true } });
    await prisma.caregiver.update({
      where: { id: c.id },
      data: { ratingAvg: Math.round((agg._avg.caregiverRating ?? 0) * 10) / 10, ratingCount: agg._count.caregiverRating },
    });
  }
  for (const s of services) {
    const sold = await prisma.booking.count({ where: { serviceId: s.id, status: "COMPLETED" } });
    await prisma.service.update({ where: { id: s.id }, data: { soldCount: sold } });
  }

  // --- Kỳ đối soát: các tuần đã qua (tuần trước: chờ chuyển; cũ hơn: đã chuyển) ---
  const todayVn = fromVnLocal(toVnDateInput(NOW));
  const weekday = new Date(todayVn.getTime() + 7 * 3_600_000).getUTCDay();
  const thisMonday = new Date(todayVn.getTime() - ((weekday + 6) % 7) * 86_400_000);
  for (let w = 1; w <= 6; w++) {
    const start = new Date(thisMonday.getTime() - w * 7 * 86_400_000);
    const end = new Date(start.getTime() + 7 * 86_400_000);
    const rows = await prisma.booking.findMany({ where: { status: "COMPLETED", payoutId: null, completedAt: { gte: start, lt: end } } });
    const byProvider = new Map<string, typeof rows>();
    for (const r of rows) byProvider.set(r.providerId, [...(byProvider.get(r.providerId) ?? []), r]);
    for (const [providerId, list] of byProvider) {
      const payout = await prisma.providerPayout.create({
        data: {
          providerId, periodStart: new Date(toVnDateInput(start)), periodEnd: new Date(toVnDateInput(new Date(end.getTime() - 86_400_000))),
          bookingCount: list.length, grossAmount: list.reduce((s, b) => s + b.subtotalAmount, 0),
          commissionAmount: list.reduce((s, b) => s + b.commissionAmount, 0),
          payoutAmount: list.reduce((s, b) => s + b.providerPayoutAmount, 0),
          status: w === 1 ? "PENDING" : "PAID", paidAt: w === 1 ? null : new Date(end.getTime() + 86_400_000),
          paidBy: w === 1 ? null : admin.id, transferReference: w === 1 ? null : `FT${toVnDateInput(end).replace(/-/g, "")}${providerId.slice(0, 4).toUpperCase()}`,
        },
      });
      await prisma.booking.updateMany({ where: { id: { in: list.map((b) => b.id) } }, data: { payoutId: payout.id } });
    }
  }

  // --- Yêu thích của khách demo ---
  await prisma.wishlist.createMany({
    data: [providers[0], providers[2], providers[5]].map((p) => ({ customerId: demo.id, providerId: p.id })),
  });

  // --- Gán ảnh trong public/images cho gói, đơn vị, nhân viên ---
  await assignImages(prisma);

  const counts = {
    users: await prisma.user.count(), providers: await prisma.provider.count(), services: await prisma.service.count(),
    caregivers: await prisma.caregiver.count(), orders: await prisma.order.count(), bookings: await prisma.booking.count(),
    reviews: await prisma.review.count(), vouchers: await prisma.voucher.count(), payouts: await prisma.providerPayout.count(),
  };
  console.log("  ", counts);
  console.log(`Xong. Tài khoản demo (mật khẩu ${DEMO_PASSWORD}): khachhang@demo.vn · doitac@demo.vn · admin@demo.vn`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

