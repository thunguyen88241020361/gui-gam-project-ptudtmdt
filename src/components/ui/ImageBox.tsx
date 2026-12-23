"use client";

import { useState } from "react";
import { ImageIcon, UserRound } from "lucide-react";

/** Ảnh có ô thay thế (nền blue-100 + icon blue-400) khi chưa có ảnh hoặc ảnh lỗi */
export function ImageBox({
  src,
  alt,
  className = "",
  kind = "image",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  kind?: "image" | "avatar";
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    const Icon = kind === "avatar" ? UserRound : ImageIcon;
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center ${kind === "avatar" ? "bg-blue-200 text-blue-600" : "bg-blue-100 text-blue-400"} ${className}`}
      >
        <Icon className="h-1/3 max-h-10 w-1/3 max-w-10" aria-hidden />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
