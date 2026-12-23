import type { CommissionRule, Prisma } from "@prisma/client";

/**
 * Chọn quy tắc hoa hồng đang hiệu lực, cụ thể nhất thắng (PROJECT_SPEC 7.3 bước 4):
 * đơn vị + loại dịch vụ → chỉ đơn vị → chỉ loại dịch vụ → toàn sàn; cùng mức thì effective_from mới nhất.
 */
export async function pickCommissionRule(
  db: Prisma.TransactionClient,
  providerId: string,
  categoryId: string,
  now = new Date(),
): Promise<CommissionRule | null> {
  const rules = await db.commissionRule.findMany({
    where: {
      isActive: true,
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }],
      AND: [
        { OR: [{ providerId: null }, { providerId }] },
        { OR: [{ categoryId: null }, { categoryId }] },
      ],
    },
  });
  const rank = (r: CommissionRule) => (r.providerId && r.categoryId ? 3 : r.providerId ? 2 : r.categoryId ? 1 : 0);
  rules.sort((a, b) => rank(b) - rank(a) || b.effectiveFrom.getTime() - a.effectiveFrom.getTime());
  return rules[0] ?? null;
}
