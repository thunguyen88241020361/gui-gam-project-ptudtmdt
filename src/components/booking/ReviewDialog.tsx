"use client";

import { useActionState, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/app/actions/booking";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormMessage, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

function StarPicker({ name, label, error }: { name: string; label: string; error?: string }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const text = ["", "Rất tệ", "Chưa tốt", "Bình thường", "Tốt", "Tuyệt vời"];
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-slate-700">
        {label}
        <span className="ml-0.5 text-red-600">*</span>
      </legend>
      <input type="hidden" name={name} value={value || ""} />
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i} sao`}
            aria-pressed={value === i}
            onClick={() => setValue(i)}
            onMouseEnter={() => setHover(i)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <Star className={`h-8 w-8 ${(hover || value) >= i ? "fill-amber-500 text-amber-500" : "fill-slate-200 text-slate-200"}`} aria-hidden />
          </button>
        ))}
        <span className="ml-2 text-sm font-medium text-slate-600">{text[hover || value]}</span>
      </div>
      {error && <p className="mt-1 text-[13px] text-red-600">{error}</p>}
    </fieldset>
  );
}

/** Popup 13: chấm sao 1–5 + nhận xét cho đơn vị và nhân viên. Mở từ trang 06 và 18. */
export function ReviewDialog({
  bookingId,
  providerName,
  caregiverName,
  serviceName,
}: {
  bookingId: string;
  providerName: string;
  caregiverName: string | null;
  serviceName: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(submitReviewAction, null);
  const fe = state?.fieldErrors ?? {};
  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Star className="h-5 w-5" aria-hidden /> Đánh giá
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Đánh giá lịch hẹn">
        <form action={action} className="space-y-5">
          <input type="hidden" name="bookingId" value={bookingId} />
          <p className="text-sm text-slate-600">{serviceName}</p>
          {state?.error && <FormMessage>{state.error}</FormMessage>}
          <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
            <StarPicker name="providerRating" label={`Đơn vị ${providerName}`} error={fe.providerRating} />
            <Textarea name="providerComment" aria-label="Nhận xét về đơn vị" placeholder="Bạn thấy đơn vị hỗ trợ thế nào? (không bắt buộc)" />
          </div>
          {caregiverName && (
            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <StarPicker name="caregiverRating" label={`Nhân viên ${caregiverName}`} error={fe.caregiverRating} />
              <Textarea name="caregiverComment" aria-label="Nhận xét về nhân viên" placeholder="Nhân viên chăm sóc Ông, Bà có chu đáo không? (không bắt buộc)" />
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Để sau
            </Button>
            <SubmitButton pendingText="Đang gửi…">Gửi đánh giá</SubmitButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
