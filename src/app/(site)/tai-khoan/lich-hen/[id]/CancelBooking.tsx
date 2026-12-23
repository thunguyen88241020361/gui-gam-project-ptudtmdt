"use client";

import { useActionState, useEffect, useState } from "react";
import { cancelBookingAction } from "@/app/actions/booking";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormMessage, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Nút "Hủy lịch" + hộp thoại xác nhận ghi rõ số tiền được hoàn */
export function CancelBooking({
  bookingId,
  refundPercent,
  refundAmount,
  freeHours,
}: {
  bookingId: string;
  refundPercent: number;
  refundAmount: string;
  freeHours: number;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(cancelBookingAction, null);
  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);
  return (
    <div className="card">
      <h2 className="font-semibold text-slate-900">Hủy lịch hẹn</h2>
      <p className="mt-1 text-sm text-slate-600">
        Hủy bây giờ bạn được hoàn <b>{refundPercent}%</b> ({refundAmount}).{" "}
        {refundPercent < 100 && `Hủy trước giờ bắt đầu từ ${freeHours} giờ mới được hoàn 100%.`}
      </p>
      <Button variant="danger" className="mt-3 w-full" onClick={() => setOpen(true)}>
        Hủy lịch
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Bạn chắc chắn muốn hủy lịch?"
        size="sm"
      >
        <form action={action} className="space-y-4">
          <input type="hidden" name="bookingId" value={bookingId} />
          {state?.error && <FormMessage>{state.error}</FormMessage>}
          <p>
            Số tiền được hoàn: <b className="text-slate-900">{refundAmount}</b> ({refundPercent}%). Gửi Gắm hoàn tiền về tài khoản đã thanh toán trong 3–5 ngày làm việc.
            Thao tác này không hoàn tác được.
          </p>
          <div>
            <label htmlFor="cancel-reason" className="mb-1.5 block text-sm font-medium text-slate-700">
              Lý do hủy (không bắt buộc)
            </label>
            <Textarea id="cancel-reason" name="reason" placeholder="Ví dụ: gia đình đổi kế hoạch" />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Giữ lịch
            </Button>
            <SubmitButton variant="dangerSolid" pendingText="Đang hủy…">
              Xác nhận hủy
            </SubmitButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
