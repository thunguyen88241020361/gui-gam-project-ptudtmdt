import { prisma } from "./prisma";
import { getSettings } from "./settings";
import { vnParts } from "./format";

// Lập kỳ đối soát (PROJECT_SPEC 7.11). Chạy "lười" khi mở trang đối soát, không cần tác vụ định kỳ.
// Kỳ tuần: Thứ Hai 00:00 → Chủ nhật 23:59 giờ Việt Nam; lập từ ngày đối soát (payout.weekday) của tuần sau.

const DAY = 86_400_000;
const VN_OFFSET = 7 * 3_600_000;

/** Ngày (giờ VN) của thời điểm → Date UTC 00:00 cùng ngày (dùng cho cột date) */
function vnDay(date: Date): Date {
  const p = vnParts(date);
  return new Date(Date.UTC(p.year, p.month - 1, p.day));
}

/** Đầu kỳ chứa thời điểm `date`, dạng Date UTC 00:00 của ngày đầu kỳ (giờ VN) */
function periodStartOf(date: Date, cycle: string): Date {
  const day = vnDay(date);
  if (cycle === "MONTHLY") return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), 1));
  const sinceMonday = (day.getUTCDay() + 6) % 7;
  return new Date(day.getTime() - sinceMonday * DAY);
}

function periodEndOf(start: Date, cycle: string): Date {
  if (cycle === "MONTHLY") return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
  return new Date(start.getTime() + 6 * DAY);
}

/** Thời điểm (UTC) bắt đầu ngày `d` theo giờ VN */
const vnMidnight = (d: Date) => new Date(d.getTime() - VN_OFFSET);

/**
 * Gom các lịch đặt COMPLETED chưa có payout_id, thuộc các kỳ đã tới ngày đối soát,
 * tạo/ cập nhật 1 dòng provider_payouts cho mỗi đơn vị mỗi kỳ.
 */
export async function generatePayouts(now = new Date()) {
  const settings = await getSettings();
  const cycle = settings["payout.cycle"] === "MONTHLY" ? "MONTHLY" : "WEEKLY";
  const currentStart = periodStartOf(now, cycle);
  let cutoff: Date; // chỉ lập kỳ cho lịch hoàn thành trước mốc này
  if (cycle === "WEEKLY") {
    const settleOffset = (((Number(settings["payout.weekday"]) || 1) + 6) % 7) * DAY;
    const settleAt = vnMidnight(new Date(currentStart.getTime() + settleOffset));
    cutoff = now >= settleAt ? vnMidnight(currentStart) : vnMidnight(new Date(currentStart.getTime() - 7 * DAY));
  } else {
    cutoff = vnMidnight(currentStart);
  }

  const bookings = await prisma.booking.findMany({
    where: { status: "COMPLETED", payoutId: null, completedAt: { lt: cutoff } },
    select: { id: true, providerId: true, completedAt: true, subtotalAmount: true, commissionAmount: true, providerPayoutAmount: true },
  });
  if (bookings.length === 0) return 0;

  const groups = new Map<string, { providerId: string; periodStart: Date; ids: string[] }>();
  for (const b of bookings) {
    const start = periodStartOf(b.completedAt!, cycle);
    const key = `${b.providerId}|${start.toISOString()}`;
    if (!groups.has(key)) groups.set(key, { providerId: b.providerId, periodStart: start, ids: [] });
    groups.get(key)!.ids.push(b.id);
  }

  let created = 0;
  for (const g of groups.values()) {
    await prisma.$transaction(async (tx) => {
      let payout = await tx.providerPayout.findUnique({
        where: { providerId_periodStart: { providerId: g.providerId, periodStart: g.periodStart } },
      });
      if (payout?.status === "PAID") return; // kỳ đã chuyển tiền thì không gộp thêm
      if (!payout) {
        payout = await tx.providerPayout.create({
          data: {
            providerId: g.providerId,
            periodStart: g.periodStart,
            periodEnd: periodEndOf(g.periodStart, cycle),
            bookingCount: 0,
            grossAmount: 0,
            commissionAmount: 0,
            payoutAmount: 0,
          },
        });
        created++;
      }
      await tx.booking.updateMany({ where: { id: { in: g.ids }, payoutId: null }, data: { payoutId: payout.id } });
      const sum = await tx.booking.aggregate({
        where: { payoutId: payout.id },
        _count: { _all: true },
        _sum: { subtotalAmount: true, commissionAmount: true, providerPayoutAmount: true },
      });
      await tx.providerPayout.update({
        where: { id: payout.id },
        data: {
          bookingCount: sum._count._all,
          grossAmount: sum._sum.subtotalAmount ?? 0,
          commissionAmount: sum._sum.commissionAmount ?? 0,
          payoutAmount: sum._sum.providerPayoutAmount ?? 0,
        },
      });
    });
  }
  return created;
}
