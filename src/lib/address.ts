import { prisma } from "./prisma";

// Đơn vị hành chính dạng cây (PROJECT_SPEC 8): dữ liệu khởi tạo theo cơ cấu 2 cấp Tỉnh → Phường/Xã.

export async function getProvinces() {
  return prisma.administrativeUnit.findMany({ where: { level: "PROVINCE" }, orderBy: { name: "asc" } });
}

export async function getChildUnits(parentCode: string) {
  return prisma.administrativeUnit.findMany({ where: { parentCode }, orderBy: { name: "asc" } });
}

/** Mã của đơn vị và các cấp trên của nó (phường → tỉnh) */
export async function getAncestorCodes(code: string): Promise<string[]> {
  const codes: string[] = [];
  let current: string | null = code;
  for (let i = 0; current && i < 4; i++) {
    codes.push(current);
    const unit: { parentCode: string | null } | null = await prisma.administrativeUnit.findUnique({
      where: { code: current },
      select: { parentCode: true },
    });
    current = unit?.parentCode ?? null;
  }
  return codes;
}

/** Mã của đơn vị và mọi cấp dưới của nó */
export async function getDescendantCodes(code: string): Promise<string[]> {
  const result = [code];
  let frontier = [code];
  for (let i = 0; frontier.length && i < 3; i++) {
    const children = await prisma.administrativeUnit.findMany({
      where: { parentCode: { in: frontier } },
      select: { code: true },
    });
    frontier = children.map((c) => c.code);
    result.push(...frontier);
  }
  return result;
}

/** Địa chỉ (phường/xã) có nằm trong khu vực phục vụ của đơn vị không */
export async function isAddressServed(providerId: string, wardCode: string): Promise<boolean> {
  const codes = await getAncestorCodes(wardCode);
  const hit = await prisma.providerServiceArea.findFirst({ where: { providerId, areaCode: { in: codes } } });
  return !!hit;
}
