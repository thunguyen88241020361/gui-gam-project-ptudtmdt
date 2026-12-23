"use client";

import { useEffect, useState } from "react";
import { Select } from "./Field";

type Unit = { code: string; name: string };

/**
 * Ô chọn địa chỉ: Tỉnh/Thành phố → Phường/Xã (cơ cấu 2 cấp). Dùng ở trang 01/02 (khu vực tìm kiếm),
 * 17 (địa chỉ chăm sóc) và 08.2. Gửi lên 2 trường: `${name}Province`, `${name}Ward`.
 */
export function AreaSelect({
  provinces,
  name = "area",
  defaultProvince = "",
  defaultWard = "",
  required = false,
  wardOptional = false,
  errors = {},
  onChange,
  compact = false,
}: {
  provinces: Unit[];
  name?: string;
  defaultProvince?: string;
  defaultWard?: string;
  required?: boolean;
  wardOptional?: boolean;
  errors?: { province?: string; ward?: string };
  onChange?: (v: { province: string; ward: string }) => void;
  compact?: boolean;
}) {
  const [province, setProvince] = useState(defaultProvince);
  const [ward, setWard] = useState(defaultWard);
  const [wards, setWards] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!province) {
      setWards([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/dia-chi?cha=${province}`)
      .then((r) => r.json())
      .then((data: Unit[]) => !cancelled && setWards(data))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [province]);

  useEffect(() => onChange?.({ province, ward }), [province, ward]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = (text: string, req: boolean, id: string) =>
    compact ? null : (
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {text}
        {req && <span className="ml-0.5 text-red-600">*</span>}
      </label>
    );

  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-2" : "sm:grid-cols-2 sm:gap-4"}`}>
      <div>
        {label("Tỉnh/Thành phố", required, `${name}-province`)}
        <Select
          id={`${name}-province`}
          name={`${name}Province`}
          value={province}
          aria-label="Tỉnh/Thành phố"
          invalid={!!errors.province}
          onChange={(e) => {
            setProvince(e.target.value);
            setWard("");
          }}
        >
          <option value="">{compact ? "Tỉnh/Thành" : "Chọn tỉnh/thành phố"}</option>
          {provinces.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </Select>
        {errors.province && <p className="mt-1 text-[13px] text-red-600">{errors.province}</p>}
      </div>
      <div>
        {label("Phường/Xã", required && !wardOptional, `${name}-ward`)}
        <Select
          id={`${name}-ward`}
          name={`${name}Ward`}
          value={ward}
          aria-label="Phường/Xã"
          disabled={!province || loading}
          invalid={!!errors.ward}
          onChange={(e) => setWard(e.target.value)}
        >
          <option value="">{loading ? "Đang tải…" : wardOptional ? "Tất cả phường/xã" : "Chọn phường/xã"}</option>
          {wards.map((w) => (
            <option key={w.code} value={w.code}>
              {w.name}
            </option>
          ))}
        </Select>
        {errors.ward && <p className="mt-1 text-[13px] text-red-600">{errors.ward}</p>}
      </div>
    </div>
  );
}
