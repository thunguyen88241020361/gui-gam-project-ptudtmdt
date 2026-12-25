import Link from "next/link";

/** Biểu tượng ngôi nhà và đôi tay (nền trong suốt). Trên nền tối đặt trong ô trắng để thấy rõ. */
export function LogoMark({ size = 44, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-mark.png"
      alt=""
      width={size}
      height={size}
      className={`shrink-0 ${onDark ? "rounded-[10px] bg-white p-1" : ""}`}
    />
  );
}

export function Logo({ href = "/", light = false, subtitle }: { href?: string; light?: boolean; subtitle?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Gửi Gắm - về trang chủ">
      <LogoMark onDark={light} />
      <span className="flex flex-col leading-none">
        <span className={`text-[22px] font-bold ${light ? "text-white" : "text-slate-900"}`}>Gửi Gắm</span>
        {subtitle && <span className="mt-1 text-xs font-medium text-slate-500">{subtitle}</span>}
      </span>
    </Link>
  );
}
