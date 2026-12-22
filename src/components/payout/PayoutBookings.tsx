import { prisma } from "@/lib/prisma";
import { formatDateTime, formatVND } from "@/lib/format";

/** Bảng lịch đặt trong 1 kỳ đối soát (dùng chung 08.6 và 07.8). Nơi gọi phải kiểm tra quyền xem kỳ này. */
export async function PayoutBookings({ payoutId }: { payoutId: string }) {
  const bookings = await prisma.booking.findMany({
    where: { payoutId },
    orderBy: { completedAt: "asc" },
    select: {
      id: true,
      bookingCode: true,
      serviceName: true,
      completedAt: true,
      subtotalAmount: true,
      commissionType: true,
      commissionValue: true,
      commissionAmount: true,
      providerPayoutAmount: true,
    },
  });
  if (bookings.length === 0) return <p className="mt-4 text-sm text-slate-500">Kỳ này không có lịch đặt.</p>;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-[13px] font-semibold uppercase text-slate-500">
            <th className="py-2 pr-3">Mã lịch</th>
            <th className="py-2 pr-3">Dịch vụ</th>
            <th className="py-2 pr-3">Hoàn thành</th>
            <th className="py-2 pr-3 text-right">Giá trị</th>
            <th className="py-2 pr-3 text-right">Hoa hồng</th>
            <th className="py-2 text-right">Đơn vị nhận</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} className="border-b border-slate-100 last:border-0">
              <td className="py-2.5 pr-3 font-medium text-slate-900">{b.bookingCode}</td>
              <td className="py-2.5 pr-3">{b.serviceName}</td>
              <td className="py-2.5 pr-3 text-slate-600">{b.completedAt ? formatDateTime(b.completedAt) : "—"}</td>
              <td className="py-2.5 pr-3 text-right">{formatVND(b.subtotalAmount)}</td>
              <td className="py-2.5 pr-3 text-right text-slate-600">
                −{formatVND(b.commissionAmount)}
                <span className="block text-xs text-slate-400">
                  {b.commissionType === "PERCENT" ? `${Number(b.commissionValue)}%` : formatVND(Number(b.commissionValue))}
                </span>
              </td>
              <td className="py-2.5 text-right font-semibold text-slate-900">{formatVND(b.providerPayoutAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
