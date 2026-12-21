"use client";

import { useEffect } from "react";

/** Cuộn tới lịch đặt của đơn vừa đặt (?don=...) */
export function ScrollToHighlight() {
  useEffect(() => {
    document.querySelector('[id^="vua-dat-"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  return null;
}
