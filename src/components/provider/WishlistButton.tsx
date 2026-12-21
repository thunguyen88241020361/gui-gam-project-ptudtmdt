"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/app/actions/wishlist";

/** Nút ♡ yêu thích (cập nhật ngay trên giao diện, server lưu sau) */
export function WishlistButton({
  providerId,
  liked,
  providerName,
  variant = "icon",
}: {
  providerId: string;
  liked: boolean;
  providerName: string;
  variant?: "icon" | "button";
}) {
  const [optimistic, setOptimistic] = useOptimistic(liked);
  const [, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        fd.set("returnTo", window.location.pathname + window.location.search);
        startTransition(async () => {
          setOptimistic(!optimistic);
          await toggleWishlistAction(fd);
        });
      }}
    >
      <input type="hidden" name="providerId" value={providerId} />
      <button
        type="submit"
        aria-pressed={optimistic}
        aria-label={optimistic ? `Bỏ yêu thích ${providerName}` : `Yêu thích ${providerName}`}
        className={
          variant === "icon"
            ? "flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-primary hover:bg-white"
            : "inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border-[1.5px] border-slate-300 bg-white px-4 text-[15px] font-semibold text-slate-700 hover:border-red-300"
        }
      >
        <Heart className={`h-5 w-5 ${optimistic ? "fill-red-600 text-red-600" : "text-slate-600"}`} aria-hidden />
        {variant === "button" && (optimistic ? "Đã yêu thích" : "Yêu thích")}
      </button>
    </form>
  );
}
