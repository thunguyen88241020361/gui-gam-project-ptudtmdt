"use client";

import { useState } from "react";
import { Award, Briefcase, Star } from "lucide-react";
import { ImageBox } from "@/components/ui/ImageBox";
import { Modal } from "@/components/ui/Modal";
import { StarRow } from "@/components/ui/Stars";
import { GENDER_LABEL } from "@/lib/constants";

type Caregiver = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  gender: string;
  birthYear: number | null;
  yearsExperience: number;
  bio: string | null;
  skills: string[];
  certificates: string[];
  ratingAvg: number;
  ratingCount: number;
  services: { id: string; name: string }[];
  reviews: { id: string; rating: number; comment: string | null; customer: string; date: string }[];
};

/** Lưới nhân viên + popup hồ sơ nhân viên (trang 04). Không hiện SĐT nhân viên. */
export function CaregiverList({ caregivers }: { caregivers: Caregiver[] }) {
  const [open, setOpen] = useState<Caregiver | null>(null);
  const rating = (c: Caregiver) => (c.ratingCount ? c.ratingAvg.toLocaleString("vi-VN", { minimumFractionDigits: 1 }) : "Mới");
  return (
    <>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {caregivers.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setOpen(c)}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-3 text-left hover:border-blue-300 hover:bg-blue-50"
            >
              <ImageBox src={c.avatarUrl} alt="" kind="avatar" className="h-14 w-14 shrink-0 rounded-full" />
              <span className="min-w-0">
                <span className="block truncate font-semibold text-slate-900">{c.fullName}</span>
                <span className="block text-[13px] text-slate-500">
                  {GENDER_LABEL[c.gender]} · {c.yearsExperience} năm kinh nghiệm
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[13px]">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden /> {rating(c)}
                  {c.ratingCount > 0 && <span className="text-slate-500">({c.ratingCount})</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Modal open={!!open} onClose={() => setOpen(null)} title="Hồ sơ nhân viên" size="lg">
        {open && (
          <div>
            <div className="flex items-center gap-4">
              <ImageBox src={open.avatarUrl} alt={open.fullName} kind="avatar" className="h-20 w-20 rounded-full" />
              <div>
                <h3 className="h3">{open.fullName}</h3>
                <p className="text-sm text-slate-600">
                  {GENDER_LABEL[open.gender]}
                  {open.birthYear ? ` · ${new Date().getFullYear() - open.birthYear} tuổi` : ""} · {open.yearsExperience} năm kinh nghiệm
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden /> {rating(open)}
                  {open.ratingCount > 0 && <span className="text-slate-500">({open.ratingCount} đánh giá)</span>}
                </p>
              </div>
            </div>
            {open.bio && <p className="mt-4 leading-relaxed">{open.bio}</p>}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="flex items-center gap-2 font-semibold text-slate-900"><Briefcase className="h-4 w-4 text-blue-600" aria-hidden /> Kỹ năng</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">{open.skills.map((s) => <span key={s} className="tag">{s}</span>)}</div>
              </div>
              <div>
                <h4 className="flex items-center gap-2 font-semibold text-slate-900"><Award className="h-4 w-4 text-blue-600" aria-hidden /> Chứng chỉ</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{open.certificates.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            </div>
            <div className="mt-5">
              <h4 className="font-semibold text-slate-900">Gói dịch vụ đảm nhận</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{open.services.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
            </div>
            <div className="mt-5">
              <h4 className="font-semibold text-slate-900">Đánh giá gần đây</h4>
              {open.reviews.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Chưa có đánh giá.</p>
              ) : (
                <ul className="mt-2 space-y-3">
                  {open.reviews.map((r) => (
                    <li key={r.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900">{r.customer}</span>
                        <span className="text-[13px] text-slate-500">{r.date}</span>
                      </div>
                      <StarRow value={r.rating} size={14} />
                      {r.comment && <p className="mt-1">{r.comment}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="mt-5 text-[13px] text-slate-500">Số điện thoại nhân viên hiện trong lịch hẹn sau khi đơn vị xác nhận.</p>
          </div>
        )}
      </Modal>
    </>
  );
}
