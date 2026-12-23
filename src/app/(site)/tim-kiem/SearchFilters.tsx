import Link from "next/link";
import type { SearchFilters as F } from "@/lib/search";
import { AreaSelect } from "@/components/ui/AreaSelect";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/** 10 bộ lọc của trang 02 (PROJECT_SPEC 7.1), gửi bằng form GET */
export function SearchFilters({
  f,
  provinces,
  categories,
  areaProvince,
  areaWard,
}: {
  f: F;
  provinces: { code: string; name: string }[];
  categories: { slug: string; name: string }[];
  areaProvince: string;
  areaWard: string;
}) {
  const times: string[] = [];
  for (let m = 6 * 60; m <= 21 * 60; m += 30) times.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  const group = "border-t border-slate-200 pt-4";
  const title = "mb-2 block text-sm font-semibold text-slate-900";

  return (
    <form method="get" action="/tim-kiem" className="space-y-4 p-4">
      <input type="hidden" name="sap-xep" value={f.sort ?? "danh-gia"} />
      <div>
        <label htmlFor="f-q" className={title}>Từ khóa</label>
        <Input id="f-q" name="q" defaultValue={f.q} placeholder="Tên đơn vị, gói dịch vụ…" />
      </div>
      <div className={group}>
        <span className={title}>Khu vực</span>
        <AreaSelect provinces={provinces} name="kv" defaultProvince={areaProvince} defaultWard={areaWard} wardOptional compact />
      </div>
      <div className={group}>
        <label htmlFor="f-cat" className={title}>Loại dịch vụ</label>
        <Select id="f-cat" name="loai" defaultValue={f.category ?? ""}>
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </Select>
      </div>
      <div className={`${group} grid grid-cols-[1.4fr_1fr] gap-2`}>
        <div>
          <label htmlFor="f-date" className={title}>Ngày</label>
          <Input id="f-date" type="date" name="ngay" defaultValue={f.date} />
        </div>
        <div>
          <label htmlFor="f-time" className={title}>Giờ</label>
          <Select id="f-time" name="gio" defaultValue={f.time ?? ""}>
            <option value="">Bất kỳ</option>
            {times.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </div>
      </div>
      <div className={group}>
        <span className={title}>Khoảng giá (giá thấp nhất)</span>
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" name="gia-tu" min={0} step={10000} defaultValue={f.minPrice} placeholder="Từ" aria-label="Giá từ" />
          <Input type="number" name="gia-den" min={0} step={10000} defaultValue={f.maxPrice} placeholder="Đến" aria-label="Giá đến" />
        </div>
      </div>
      <div className={group}>
        <label htmlFor="f-star" className={title}>Đánh giá</label>
        <Select id="f-star" name="sao" defaultValue={f.rating ? String(f.rating) : ""}>
          <option value="">Tất cả</option>
          <option value="4.5">Từ 4,5 sao</option>
          <option value="4">Từ 4 sao</option>
          <option value="3">Từ 3 sao</option>
        </Select>
      </div>
      <div className={`${group} grid grid-cols-2 gap-2`}>
        <div>
          <label htmlFor="f-gender" className={title}>Nhân viên</label>
          <Select id="f-gender" name="gioi-tinh" defaultValue={f.gender ?? ""}>
            <option value="">Nam/Nữ</option>
            <option value="FEMALE">Nữ</option>
            <option value="MALE">Nam</option>
          </Select>
        </div>
        <div>
          <label htmlFor="f-exp" className={title}>Kinh nghiệm</label>
          <Select id="f-exp" name="kinh-nghiem" defaultValue={f.experience ? String(f.experience) : ""}>
            <option value="">Bất kỳ</option>
            <option value="1">Từ 1 năm</option>
            <option value="3">Từ 3 năm</option>
            <option value="5">Từ 5 năm</option>
          </Select>
        </div>
      </div>
      <div className={`${group} space-y-3`}>
        <label className="flex items-center gap-3 text-[15px]">
          <input type="checkbox" name="bao-hiem" value="1" defaultChecked={f.insurance} className="h-[18px] w-[18px] accent-blue-600" />
          Có bảo hiểm
        </label>
        <label className="flex items-center gap-3 text-[15px]">
          <input type="checkbox" name="giam-gia" value="1" defaultChecked={f.sale} className="h-[18px] w-[18px] accent-blue-600" />
          Đang giảm giá
        </label>
      </div>
      <div className="flex gap-2 border-t border-slate-200 pt-4">
        <Link href="/tim-kiem" className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[10px] text-[15px] font-semibold text-slate-700 hover:bg-slate-100">
          Xóa lọc
        </Link>
        <Button type="submit" className="flex-1">Áp dụng</Button>
      </div>
    </form>
  );
}
