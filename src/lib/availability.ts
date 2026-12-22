import { prisma } from "./prisma";
import { getSettings } from "./settings";
import { computeEndAt } from "./pricing";
import { fromVnLocal, vnParts } from "./format";
import { ACTIVE_BOOKING_STATUSES } from "./booking-status";
import { runLazyJobs } from "./lazy-jobs";

// Chặn trùng lịch (PROJECT_SPEC 7.4, bước 1–4). Dùng chung cho bộ chọn giờ (trang 05),
// thêm vào giỏ, tạo đơn và khi đối tác chọn nhân viên.

type Interval = { start: number; end: number }; // ms, [start, end)
type Window = { weekday: number; startMin: number; endMin: number };

export type SlotService = {
  id: string;
  providerId: string;
  pricingUnit: string;
  durationMinutes: number | null;
};

/** "HH:mm" lưu ở cột time → số phút trong ngày */
function timeToMinutes(t: Date): number {
  return t.getUTCHours() * 60 + t.getUTCMinutes();
}

function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && b.start < a.end;
}

/** Khung [start, end) có nằm trọn trong một khung rảnh hằng tuần (giờ VN) không */
function fitsWeeklyWindow(windows: Window[], start: Date, end: Date): boolean {
  const s = vnParts(start);
  const e = vnParts(new Date(end.getTime() - 1)); // phút cuối thuộc cùng ngày
  if (s.year !== e.year || s.month !== e.month || s.day !== e.day) return false;
  const startMin = s.hour * 60 + s.minute;
  const endMin = startMin + Math.round((end.getTime() - start.getTime()) / 60_000);
  return windows.some((w) => w.weekday === s.weekday && w.startMin <= startMin && endMin <= w.endMin);
}

type CaregiverCalendar = { id: string; windows: Window[]; busy: Interval[] };

/** Nạp lịch rảnh + lịch bận của các nhân viên trong khoảng thời gian cần xét */
async function loadCalendars(
  caregiverIds: string[],
  from: Date,
  to: Date,
  opts: { customerId?: string; excludeCartItemId?: string; excludeBookingId?: string; bufferMinutes: number },
): Promise<CaregiverCalendar[]> {
  if (caregiverIds.length === 0) return [];
  const [windows, bookings, cartItems] = await Promise.all([
    prisma.caregiverWeeklyAvailability.findMany({ where: { caregiverId: { in: caregiverIds } } }),
    prisma.booking.findMany({
      where: {
        caregiverId: { in: caregiverIds },
        status: { in: ACTIVE_BOOKING_STATUSES },
        ...(opts.excludeBookingId ? { id: { not: opts.excludeBookingId } } : {}),
        startAt: { lt: to },
        blockedUntil: { gt: from },
      },
      select: { caregiverId: true, startAt: true, blockedUntil: true },
    }),
    // Bước 4: các dòng khác trong giỏ của chính khách cũng chiếm lịch nhân viên
    opts.customerId
      ? prisma.cartItem.findMany({
          where: {
            customerId: opts.customerId,
            caregiverId: { in: caregiverIds },
            ...(opts.excludeCartItemId ? { id: { not: opts.excludeCartItemId } } : {}),
          },
          include: { service: true },
        })
      : Promise.resolve([]),
  ]);

  return caregiverIds.map((id) => ({
    id,
    windows: windows
      .filter((w) => w.caregiverId === id)
      .map((w) => ({ weekday: w.weekday, startMin: timeToMinutes(w.startTime), endMin: timeToMinutes(w.endTime) })),
    busy: [
      ...bookings
        .filter((b) => b.caregiverId === id)
        .map((b) => ({ start: b.startAt.getTime(), end: b.blockedUntil.getTime() })),
      ...cartItems
        .filter((c) => c.caregiverId === id)
        .map((c) => {
          const end = computeEndAt(c.startAt, c.service.pricingUnit, c.quantity, c.service.durationMinutes);
          return { start: c.startAt.getTime(), end: end.getTime() + opts.bufferMinutes * 60_000 };
        }),
    ],
  }));
}

function isCaregiverFree(cal: CaregiverCalendar, unit: string, start: Date, end: Date, blockedUntil: Date) {
  if (unit !== "MONTH" && !fitsWeeklyWindow(cal.windows, start, end)) return false;
  const iv = { start: start.getTime(), end: blockedUntil.getTime() };
  return !cal.busy.some((b) => overlaps(b, iv));
}

/** Nhân viên ACTIVE của đơn vị, làm được gói này */
async function qualifiedCaregiverIds(service: SlotService): Promise<string[]> {
  const rows = await prisma.caregiverService.findMany({
    where: { serviceId: service.id, caregiver: { status: "ACTIVE", providerId: service.providerId } },
    select: { caregiverId: true },
  });
  return rows.map((r) => r.caregiverId);
}

export type SlotCheckInput = {
  service: SlotService;
  caregiverId: string | null;
  startAt: Date;
  quantity: number;
  customerId?: string;
  excludeCartItemId?: string;
  /** Đối tác chọn nhân viên cho lịch đặt có sẵn: bỏ qua bước 1 và không tính chính lịch đặt đó là bận */
  existingBookingId?: string;
};

export type SlotCheckResult = { ok: true; endAt: Date; blockedUntil: Date } | { ok: false; error: string };

/** Kiểm tra 1 lịch đặt theo mục 7.4 bước 1–3 (+ bước 4 với giỏ của khách). */
export async function checkSlot(input: SlotCheckInput): Promise<SlotCheckResult> {
  await runLazyJobs();
  const settings = await getSettings();
  const now = Date.now();
  const { service, startAt, quantity } = input;

  // Bước 1: thời gian hợp lệ (không áp dụng khi đối tác phân công cho lịch đặt đã có)
  if (!input.existingBookingId && startAt.getTime() < now + settings["booking.min_lead_hours"] * 3_600_000) {
    return { ok: false, error: `Lịch cần bắt đầu sau thời điểm đặt ít nhất ${settings["booking.min_lead_hours"]} giờ.` };
  }
  if (!input.existingBookingId && startAt.getTime() > now + settings["booking.max_advance_days"] * 86_400_000) {
    return { ok: false, error: `Chỉ đặt trước tối đa ${settings["booking.max_advance_days"]} ngày.` };
  }
  const endAt = computeEndAt(startAt, service.pricingUnit, quantity, service.durationMinutes);
  const blockedUntil = new Date(endAt.getTime() + settings["booking.buffer_minutes"] * 60_000);

  if (!input.caregiverId) return { ok: true, endAt, blockedUntil }; // bước 6: để đơn vị phân công

  // Bước 2: nhân viên hợp lệ
  const qualified = await qualifiedCaregiverIds(service);
  if (!qualified.includes(input.caregiverId)) {
    return { ok: false, error: "Nhân viên này không thực hiện gói dịch vụ đã chọn." };
  }
  // Bước 3 (+4): không trùng lịch
  const [cal] = await loadCalendars([input.caregiverId], startAt, blockedUntil, {
    customerId: input.customerId,
    excludeCartItemId: input.excludeCartItemId,
    excludeBookingId: input.existingBookingId,
    bufferMinutes: settings["booking.buffer_minutes"],
  });
  if (service.pricingUnit !== "MONTH" && !fitsWeeklyWindow(cal.windows, startAt, endAt)) {
    return { ok: false, error: "Khung giờ này nằm ngoài lịch làm việc của nhân viên." };
  }
  if (!isCaregiverFree(cal, service.pricingUnit, startAt, endAt, blockedUntil)) {
    return { ok: false, error: "Nhân viên đã có lịch trong khung giờ này. Bạn vui lòng chọn giờ khác." };
  }
  return { ok: true, endAt, blockedUntil };
}

export type Slot = { time: string; available: boolean };

/**
 * Khung giờ bắt đầu trong 1 ngày (giờ VN), mỗi 30 phút từ 06:00 tới 21:00.
 * Có chọn nhân viên: khung trống của nhân viên đó. Không chọn: khung có ít nhất 1 nhân viên phù hợp còn trống.
 */
export async function getSlots(input: {
  service: SlotService;
  caregiverId: string | null;
  date: string; // YYYY-MM-DD
  quantity: number;
  customerId?: string;
  excludeCartItemId?: string;
}): Promise<Slot[]> {
  await runLazyJobs();
  const settings = await getSettings();
  const now = Date.now();
  const minStart = now + settings["booking.min_lead_hours"] * 3_600_000;
  const maxStart = now + settings["booking.max_advance_days"] * 86_400_000;
  const buffer = settings["booking.buffer_minutes"] * 60_000;

  const candidates: Date[] = [];
  for (let m = 6 * 60; m <= 21 * 60; m += 30) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    candidates.push(fromVnLocal(input.date, `${hh}:${mm}`));
  }

  const ids = input.caregiverId ? [input.caregiverId] : await qualifiedCaregiverIds(input.service);
  const lastEnd = computeEndAt(
    candidates[candidates.length - 1],
    input.service.pricingUnit,
    input.quantity,
    input.service.durationMinutes,
  );
  const calendars = await loadCalendars(ids, candidates[0], new Date(lastEnd.getTime() + buffer), {
    customerId: input.customerId,
    excludeCartItemId: input.excludeCartItemId,
    bufferMinutes: settings["booking.buffer_minutes"],
  });

  return candidates.map((start) => {
    const time = `${String(vnParts(start).hour).padStart(2, "0")}:${String(vnParts(start).minute).padStart(2, "0")}`;
    if (start.getTime() < minStart || start.getTime() > maxStart) return { time, available: false };
    const end = computeEndAt(start, input.service.pricingUnit, input.quantity, input.service.durationMinutes);
    const blocked = new Date(end.getTime() + buffer);
    const available = calendars.some((c) => isCaregiverFree(c, input.service.pricingUnit, start, end, blocked));
    return { time, available };
  });
}

/**
 * Nhân viên đối tác có thể phân công cho 1 lịch đặt (PROJECT_SPEC 7.4 bước 6):
 * thuộc đơn vị, ACTIVE, làm được gói, còn trống trong khung giờ của lịch đặt.
 */
export async function getAssignableCaregivers(booking: {
  id: string;
  providerId: string;
  serviceId: string;
  pricingUnit: string;
  startAt: Date;
  endAt: Date;
}) {
  const settings = await getSettings();
  const service: SlotService = {
    id: booking.serviceId,
    providerId: booking.providerId,
    pricingUnit: booking.pricingUnit,
    durationMinutes: null,
  };
  const ids = await qualifiedCaregiverIds(service);
  const blockedUntil = new Date(booking.endAt.getTime() + settings["booking.buffer_minutes"] * 60_000);
  const calendars = await loadCalendars(ids, booking.startAt, blockedUntil, {
    excludeBookingId: booking.id,
    bufferMinutes: settings["booking.buffer_minutes"],
  });
  return calendars.filter((c) => isCaregiverFree(c, booking.pricingUnit, booking.startAt, booking.endAt, blockedUntil)).map((c) => c.id);
}
