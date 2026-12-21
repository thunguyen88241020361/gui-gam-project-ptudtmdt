import Link from "next/link";
import type { ComponentProps } from "react";

// Nút theo DESIGN.md. Mỗi màn hình tối đa 1 nút "cta".
export type ButtonVariant = "cta" | "primary" | "secondary" | "ghost" | "danger" | "dangerSolid" | "success";

const BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap [&_svg]:shrink-0 rounded-[10px] transition-colors disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40";

const VARIANTS: Record<ButtonVariant, string> = {
  cta: "min-h-[50px] bg-gradient-to-b from-blue-500 to-blue-700 px-5 text-base font-bold text-white shadow-cta hover:from-blue-600 hover:to-blue-800",
  primary: "min-h-[44px] bg-blue-600 px-5 text-[15px] font-semibold text-white shadow-primary hover:bg-blue-700",
  secondary: "min-h-[44px] border-[1.5px] border-blue-600 bg-white px-5 text-[15px] font-semibold text-blue-600 hover:bg-blue-50",
  ghost: "min-h-[44px] px-4 text-[15px] font-semibold text-slate-700 hover:bg-slate-100",
  danger: "min-h-[44px] border-[1.5px] border-red-300 bg-white px-5 text-[15px] font-semibold text-red-600 hover:bg-red-50",
  dangerSolid: "min-h-[44px] bg-red-600 px-5 text-[15px] font-semibold text-white shadow-danger hover:bg-red-700",
  success: "min-h-[44px] bg-green-600 px-5 text-[15px] font-semibold text-white hover:bg-green-700",
};

export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${BASE} ${VARIANTS[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
