"use client";

import { useSyncExternalStore } from "react";

// Danh sách đơn vị đang chọn để so sánh, lưu ở trình duyệt (PROJECT_SPEC 7.2).
const KEY = "gg_compare";
export const COMPARE_MAX = 3;
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function setCompare(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids.slice(0, COMPARE_MAX)));
  cache = null;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  if (cache === null) cache = JSON.stringify(read());
  return cache;
}

export function useCompareIds(): string[] {
  const s = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return JSON.parse(s);
}
