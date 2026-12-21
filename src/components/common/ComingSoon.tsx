import { Hammer } from "lucide-react";

/** Trang khung, chờ thành viên phụ trách hoàn thiện */
export function ComingSoon({ code, title, owner, notes }: { code: string; title: string; owner: string; notes: string[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-500">Trang {code}</p>
      <h1 className="h1 mt-1">{title}</h1>
      <div className="card mt-6 flex gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <Hammer className="h-6 w-6 text-blue-600" aria-hidden />
        </div>
        <div>
          <p className="font-semibold text-slate-900">Trang đang được xây dựng ({owner}).</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
