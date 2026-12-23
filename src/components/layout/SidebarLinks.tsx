"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, BadgeCheck, Building2, CalendarCheck, ClipboardList, FolderTree, Landmark, ListChecks,
  ReceiptText, Store, TicketPercent, UserRound, Users,
} from "lucide-react";

const ICONS = {
  chart: BarChart3, approve: BadgeCheck, building: Building2, calendar: CalendarCheck, list: ClipboardList,
  tree: FolderTree, bank: Landmark, checklist: ListChecks, receipt: ReceiptText, store: Store,
  voucher: TicketPercent, user: UserRound, users: Users,
};

export type SidebarItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };

export function SidebarLinks({ items, horizontal = false }: { items: SidebarItem[]; horizontal?: boolean }) {
  const pathname = usePathname();
  return (
    <ul className={horizontal ? "flex gap-1" : "flex flex-col gap-1"}>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl px-3 text-[15px] font-medium ${
                active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className="flex-1">{item.label}</span>
              {!!item.badge && (
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{item.badge}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
