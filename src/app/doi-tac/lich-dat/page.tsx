import { CalendarX2, Check, CheckCheck, Clock, X } from "lucide-react";
import { requireProvider } from "@/lib/session";
import { countBookingsByStatus, getBookings } from "@/lib/bookings";
import { isBookingStatus } from "@/lib/booking-status";
import { getAssignableCaregivers } from "@/lib/availability";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatVND } from "@/lib/format";
import { GENDER_LABEL, MOBILITY_LABEL } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookingStatusTabs } from "@/components/booking/BookingStatusTabs";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { ConfirmAction } from "@/components/form/ActionForm";
import { completeBookingAction, confirmBookingAction, rejectBookingAction } from "@/app/actions/provider";

export const metadata = { title: "Quản lý lịch đặt" };

export default async function ProviderBookingsPage({ searchParams }: { searchParams: Promise<{ "trang-thai"?: string }> }) {
  const sp = await searchParams;
  const { provider } = await requireProvider("/doi-tac/lich-dat");
  const status = isBookingStatus(sp["trang-thai"]) ? sp["trang-thai"] : null;
  const [bookings, counts, settings] = await Promise.all([
    getBookings({ providerId: provider.id, status }),
    countBookingsByStatus({ providerId: provider.id }),
    getSettings(),
  ]);
  const confirmHours = settings["booking.provider_confirm_hours"];
  const now = Date.now();

  // Nhân viên còn trống cho từng lịch chờ xác nhận
  const pending = bookings.filter((b) => b.status === "PENDING");
  const assignable = new Map<string, string[]>();
  await Promise.all(pending.map(async (b) => assignable.set(b.id, await getAssignableCaregivers(b))));
  const caregiverIds = [...new Set([...assignable.values()].flat())];
  const caregivers = await prisma.caregiver.findMany({
    where: { id: { in: caregiverIds } },
    select: { id: true, fullName: true, yearsExperience: true },
  });
  const cgName = new Map(caregivers.map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Quản lý lịch đặt"
        description={`Xác nhận lịch đặt trong vòng ${confirmHours} giờ kể từ khi khách thanh toán; quá hạn hệ thống tự từ chối và hoàn tiền cho khách.`}
      />
      <BookingStatusTabs basePath="/doi-tac/lich-dat" current={status ?? "ALL"} counts={counts} />

      {bookings.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={CalendarX2}
            title={status ? "Không có lịch đặt ở trạng thái này" : "Đơn vị chưa có lịch đặt nào"}
            description="Lịch đặt mới sẽ hiện ở đây ngay khi khách thanh toán thành công."
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {bookings.map((b) => {
            const deadline = b.status === "PENDING" && b.order.paidAt ? new Date(b.order.paidAt.getTime() + confirmHours * 3_600_000) : null;
            const hoursLeft = deadline ? Math.max(0, Math.floor((deadline.getTime() - now) / 3_600_000)) : 0;
            const free = assignable.get(b.id) ?? [];
            const options = free.map((id) => {
              const c = cgName.get(id);
              return { value: id, label: `${c?.fullName ?? "Nhân viên"} · ${c?.yearsExperience ?? 0} năm kinh nghiệm${id === b.caregiverId ? " (khách chọn)" : ""}` };
            });
            const canComplete = b.status === "CONFIRMED" && b.endAt.getTime() <= now;
            return (
              <li key={b.id} className={`card ${b.status === "PENDING" ? "border-amber-200" : ""}`}>
                {deadline && (
                  <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-700">
                    <Clock className="mr-1.5 inline h-4 w-4 align-[-3px]" aria-hidden />
                    Hạn xác nhận: <b>{formatDateTime(deadline)}</b> (còn khoảng {hoursLeft} giờ)
                  </p>
                )}
                <BookingSummary
                  booking={b}
                  perspective="provider"
                  actions={
                    <>
                      {b.status === "PENDING" && (
                        <>
                          <ConfirmAction
                            action={rejectBookingAction}
                            hidden={{ bookingId: b.id }}
                            label="Từ chối"
                            icon={<X className="h-5 w-5" aria-hidden />}
                            variant="danger"
                            title="Từ chối lịch đặt?"
                            description={
                              <p>
                                Khách được hoàn 100% ({formatVND(b.totalAmount)}). Lý do từ chối sẽ hiện cho khách xem. Thao tác này không hoàn tác được.
                              </p>
                            }
                            fields={[{ name: "reason", label: "Lý do từ chối", as: "textarea", required: true, placeholder: "Ví dụ: không còn nhân viên trống trong khung giờ này" }]}
                            confirmLabel="Từ chối lịch đặt"
                            confirmVariant="dangerSolid"
                          />
                          {options.length > 0 ? (
                            <ConfirmAction
                              action={confirmBookingAction}
                              hidden={{ bookingId: b.id }}
                              label="Chọn nhân viên & xác nhận"
                              icon={<Check className="h-5 w-5" aria-hidden />}
                              variant="success"
                              title="Xác nhận lịch đặt"
                              description={<p>Chọn nhân viên phụ trách. Danh sách chỉ gồm nhân viên làm được gói này và còn trống trong khung giờ của lịch.</p>}
                              fields={[
                                {
                                  name: "caregiverId",
                                  label: "Nhân viên phụ trách",
                                  as: "select",
                                  required: true,
                                  defaultValue: b.caregiverId && free.includes(b.caregiverId) ? b.caregiverId : "",
                                  options: [{ value: "", label: "Chọn nhân viên" }, ...options],
                                },
                              ]}
                              confirmLabel="Xác nhận lịch đặt"
                              confirmVariant="success"
                            />
                          ) : (
                            <span className="self-center text-sm text-red-600">Không còn nhân viên trống trong khung giờ này.</span>
                          )}
                        </>
                      )}
                      {canComplete && (
                        <ConfirmAction
                          action={completeBookingAction}
                          hidden={{ bookingId: b.id }}
                          label="Đánh dấu hoàn thành"
                          icon={<CheckCheck className="h-5 w-5" aria-hidden />}
                          variant="success"
                          title="Đánh dấu hoàn thành?"
                          description={<p>Xác nhận nhân viên đã hoàn thành buổi chăm sóc. Sau đó khách có thể đánh giá, và lịch đặt được đưa vào kỳ đối soát.</p>}
                          confirmLabel="Đã hoàn thành"
                          confirmVariant="success"
                        />
                      )}
                      {b.status === "CONFIRMED" && !canComplete && (
                        <span className="self-center text-sm text-slate-500">Đánh dấu hoàn thành được sau {formatDateTime(b.endAt)}</span>
                      )}
                    </>
                  }
                />
                <details className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-[15px]">
                  <summary className="cursor-pointer font-semibold text-blue-600">Thông tin người được chăm sóc</summary>
                  <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    <Info label="Họ tên" value={b.order.recipientName} />
                    <Info
                      label="Năm sinh · giới tính"
                      value={[b.order.recipientBirthYear, b.order.recipientGender && GENDER_LABEL[b.order.recipientGender]].filter(Boolean).join(" · ") || "—"}
                    />
                    <Info label="Khả năng đi lại" value={b.order.recipientMobilityLevel ? MOBILITY_LABEL[b.order.recipientMobilityLevel] : "—"} />
                    <Info label="Mã đơn" value={b.order.orderCode} />
                    <Info label="Ghi chú sức khỏe" value={b.order.recipientMedicalNotes || "—"} wide />
                    <Info label="Ghi chú của khách" value={b.order.customerNote || "—"} wide />
                    {b.rejectReason && <Info label="Lý do từ chối" value={b.rejectReason} wide />}
                    {b.cancelReason && <Info label="Lý do hủy" value={b.cancelReason} wide />}
                    <Info label="Đơn vị nhận (sau hoa hồng)" value={formatVND(b.providerPayoutAmount)} />
                  </dl>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Info({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-[13px] text-slate-500">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  );
}
