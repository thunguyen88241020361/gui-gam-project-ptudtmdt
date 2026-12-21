import { Check } from "lucide-react";

const STEPS = ["Chọn lịch", "Giỏ hàng", "Thanh toán", "Hoàn tất"];

/** Thanh tiến trình đặt lịch: desktop stepper 4 bước, mobile 4 vạch ngang */
export function BookingStepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <nav aria-label="Tiến trình đặt lịch">
      <ol className="hidden items-center md:flex">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          return (
            <li key={label} className="flex flex-1 items-center last:flex-none" aria-current={active ? "step" : undefined}>
              <span className="flex items-center gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                    done ? "bg-green-600 text-white" : active ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : n}
                </span>
                <span className={`whitespace-nowrap text-sm font-semibold ${active ? "text-blue-700" : done ? "text-slate-900" : "text-slate-500"}`}>{label}</span>
              </span>
              {n < STEPS.length && <span className={`mx-3 h-0.5 flex-1 ${done ? "bg-green-600" : "bg-slate-200"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
      <div className="md:hidden">
        <p className="text-sm font-semibold text-blue-700">
          Bước {current}/4 · {STEPS[current - 1]}
        </p>
        <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s} className={`h-1.5 rounded-full ${i + 1 < current ? "bg-green-600" : i + 1 === current ? "bg-blue-600" : "bg-slate-200"}`} />
          ))}
        </div>
      </div>
    </nav>
  );
}
