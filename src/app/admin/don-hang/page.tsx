import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ChevronRight, ClipboardList } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { runLazyJobs } from "@/lib/lazy-jobs";
import { BOOKING_TABS, isBookingStatus } from "@/lib/booking-status";
import { formatDateTime, formatTimeRange, formatVND } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterBar } from "@/components/layout/FilterBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { PAYMENT_STATUS_TONE, Pill } from "@/components/ui/Pill";
import { BookingStatusBadge } from "@/components/booking/BookingStatusBadge";

export const metadata = { title: "Quản lý đơn và lịch đặt" };

const PAGE_SIZE = 30;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; "thanh-toan"?: string; "lich-dat"?: string; trang?: string }>;
}) {
  const sp = await searchParams;
  await requireRole("ADMIN", "/admin/don-hang");
  await runLazyJobs();
  const q = sp.q?.trim() ?? "";
  const pay = sp["thanh-toan"] && sp["thanh-toan"] in PAYMENT_STATUS_LABEL ? sp["thanh-toan"] : "";
  const bk = sp["lich-dat"] ?? "";
  const page = Math.max(1, Number(sp.trang) || 1);

  const bookingFilter: Prisma.BookingWhereInput | null =
    bk === "CAN_HOAN"
      ? { status: { in: ["CANCELLED", "REJECTED"] }, refundAmount: 0, order: { paidAt: { not: null } } }
      : isBookingStatus(bk)
        ? { status: bk }
        : null;
  const where: Prisma.OrderWhereInput = {
    ...(pay ? { paymentStatus: pay } : {}),
    ...(bookingFilter ? { bookings: { some: bookingFilter } } : {}),
    ...(q
      ? {
          OR: [
            { orderCode: { contains: q.toUpperCase() } },
            { bookings: { some: { bookingCode: { contains: q.toUpperCase() } } } },
            { contactPhone: { contains: q.replace(/\s/g, "") } },
            { customer: { email: { contains: q, mode: "insensitive" } } },
            { customer: { fullName: { contains: q, mode: "insensitive" } } },
            { provider: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: {
        customer: { select: { fullName: true, email: true } },
        provider: { select: { name: true } },
        bookings: { orderBy: { bookingCode: "asc" }, select: { id: true, bookingCode: true, serviceName: true, status: true, startAt: true, endAt: true, totalAmount: true, refundAmount: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (n: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (pay) p.set("thanh-toan", pay);
    if (bk) p.set("lich-dat", bk);
    if (n > 1) p.set("trang", String(n));
    return `/admin/don-hang${p.size ? `?${p}` : ""}`;
  };

  return (
    <div>
      <PageHeader title="Quản lý đơn và lịch đặt" description={`${total} đơn`} />
      <FilterBar
        basePath="/admin/don-hang"
        q={q}
        placeholder="Mã đơn, mã lịch, khách hàng, đơn vị, số điện thoại"
        selects={[
          {
            name: "thanh-toan",
            label: "Thanh toán",
            value: pay,
            options: [{ value: "", label: "Mọi trạng thái thanh toán" }, ...Object.entries(PAYMENT_STATUS_LABEL).map(([value, label]) => ({ value, label }))],
          },
          {
            name: "lich-dat",
            label: "Lịch đặt",
            value: bk,
            options: [
              { value: "", label: "Mọi trạng thái lịch đặt" },
              { value: "CAN_HOAN", label: "Cần ghi nhận hoàn tiền" },
              ...BOOKING_TABS.filter((t) => t.key !== "ALL").map((t) => ({ value: t.key, label: t.label })),
            ],
          },
        ]}
      />
      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Không có đơn phù hợp" description="Bạn thử từ khóa hoặc bộ lọc khác." />
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/don-hang/${o.id}`} className="card block hover:border-blue-300">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-slate-900">{o.orderCode}</p>
                    <p className="text-sm text-slate-600">
                      {o.customer.fullName} ({o.customer.email}) → {o.provider.name}
                    </p>
                    <p className="text-[13px] text-slate-500">Tạo lúc {formatDateTime(o.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{formatVND(o.totalAmount)}</p>
                      {o.refundedAmount > 0 && <p className="text-[13px] text-slate-500">đã hoàn {formatVND(o.refundedAmount)}</p>}
                    </div>
                    <Pill tone={PAYMENT_STATUS_TONE[o.paymentStatus] ?? "slate"}>{PAYMENT_STATUS_LABEL[o.paymentStatus] ?? o.paymentStatus}</Pill>
                    <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden />
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5 border-t border-slate-200 pt-3">
                  {o.bookings.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 text-slate-700">
                        <span className="text-slate-500">{b.bookingCode}</span> · {b.serviceName} · {formatTimeRange(b.startAt, b.endAt)}
                      </span>
                      <span className="flex items-center gap-2">
                        {(b.status === "CANCELLED" || b.status === "REJECTED") && o.paidAt && b.refundAmount === 0 && (
                          <Pill tone="orange">Chờ hoàn tiền</Pill>
                        )}
                        <BookingStatusBadge status={b.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Phân trang" className="mt-6 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className="min-h-[44px] rounded-[10px] px-4 py-2.5 font-semibold text-blue-600 hover:bg-blue-50">
              ← Trước
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Trang {page}/{pages}
          </span>
          {page < pages && (
            <Link href={pageHref(page + 1)} className="min-h-[44px] rounded-[10px] px-4 py-2.5 font-semibold text-blue-600 hover:bg-blue-50">
              Sau →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
