"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { AreaSelect } from "@/components/ui/AreaSelect";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/** Ô tìm kiếm trên banner trang chủ: khu vực, loại dịch vụ, ngày giờ */
export function HomeSearch({ provinces, categories }: { provinces: { code: string; name: string }[]; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [area, setArea] = useState({ province: "79", ward: "" });
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    const areaCode = area.ward || area.province;
    if (areaCode) sp.set("khu-vuc", areaCode);
    if (category) sp.set("loai", category);
    if (date) sp.set("ngay", date);
    if (date && time) sp.set("gio", time);
    router.push(`/tim-kiem?${sp}`);
  };

  const times: string[] = [];
  for (let m = 6 * 60; m <= 21 * 60; m += 30) times.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-4 text-slate-700 shadow-search lg:grid-cols-[2fr_1.3fr_1fr_0.8fr_auto] lg:items-end lg:p-5">
      <div>
        <span className="mb-1.5 block text-sm font-medium">Khu vực</span>
        <AreaSelect provinces={provinces} name="area" defaultProvince="79" wardOptional compact onChange={setArea} />
      </div>
      <div>
        <label htmlFor="home-cat" className="mb-1.5 block text-sm font-medium">
          Loại dịch vụ
        </label>
        <Select id="home-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả dịch vụ</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="home-date" className="mb-1.5 block text-sm font-medium">
          Ngày
        </label>
        <Input id="home-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label htmlFor="home-time" className="mb-1.5 block text-sm font-medium">
          Giờ
        </label>
        <Select id="home-time" value={time} onChange={(e) => setTime(e.target.value)} disabled={!date}>
          <option value="">Bất kỳ</option>
          {times.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </div>
      <Button type="submit" variant="cta" className="w-full lg:w-auto">
        <Search className="h-5 w-5" aria-hidden /> Tìm kiếm
      </Button>
    </form>
  );
}
