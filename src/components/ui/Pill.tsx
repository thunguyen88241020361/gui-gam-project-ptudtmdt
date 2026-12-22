// Nhãn trạng thái chung (bo tròn, 12px SemiBold, có chữ kèm màu) cho các trạng thái khác lịch đặt.

const TONES = {
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
  orange: "bg-orange-100 text-orange-700",
  slate: "bg-slate-200 text-slate-600",
};

export type PillTone = keyof typeof TONES;

export function Pill({ tone, children }: { tone: PillTone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}

/** Trạng thái duyệt đơn vị */
export const PROVIDER_STATUS: Record<string, { label: string; tone: PillTone }> = {
  PENDING: { label: "Chờ duyệt", tone: "amber" },
  APPROVED: { label: "Đã duyệt", tone: "green" },
  REJECTED: { label: "Bị từ chối", tone: "red" },
};

/** Trạng thái kỳ đối soát */
export const PAYOUT_STATUS: Record<string, { label: string; tone: PillTone }> = {
  PENDING: { label: "Chờ chuyển", tone: "amber" },
  PAID: { label: "Đã chuyển", tone: "green" },
};

/** Trạng thái thanh toán của đơn */
export const PAYMENT_STATUS_TONE: Record<string, PillTone> = {
  UNPAID: "orange",
  PAID: "green",
  EXPIRED: "slate",
  PARTIALLY_REFUNDED: "blue",
  REFUNDED: "blue",
};
