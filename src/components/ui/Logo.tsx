import Link from "next/link";

/** Logo: ô vuông bo 10px nền blue-600 + trái tim trắng, chữ "Gửi Gắm" Bold 22px */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden>
      <rect width="36" height="36" rx="10" fill="#315F91" />
      <path d="M18 26s-7-4.2-7-9.2A4 4 0 0 1 18 14a4 4 0 0 1 7 2.8C25 21.8 18 26 18 26z" fill="#fff" />
    </svg>
  );
}

export function Logo({ href = "/", light = false, subtitle }: { href?: string; light?: boolean; subtitle?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Gửi Gắm - về trang chủ">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`text-[22px] font-bold ${light ? "text-white" : "text-slate-900"}`}>Gửi Gắm</span>
        {subtitle && <span className="mt-1 text-xs font-medium text-slate-500">{subtitle}</span>}
      </span>
    </Link>
  );
}
