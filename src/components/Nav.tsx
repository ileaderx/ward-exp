"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BarChart3, HandCoins, LayoutDashboard, LogOut, UserRound, Wallet } from "lucide-react";
import { logout } from "@/lib/account-actions";
import { AppIconArt } from "@/components/AppIcon";

const LINKS = [
  { href: "/dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/expenses", label: "المصاريف", icon: Wallet },
  { href: "/debts", label: "الديون", icon: HandCoins },
  { href: "/reports", label: "التقارير", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="no-print hidden w-64 shrink-0 flex-col border-e border-black/5 bg-white px-4 py-6 md:flex dark:border-white/10 dark:bg-zinc-950">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="size-9 overflow-hidden rounded-xl">
          <AppIconArt size={36} rounded />
        </div>
        <span className="text-lg font-bold">مصاريفي</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900",
              )}
            >
              <Icon className="size-5" />
              {label === "الرئيسية" ? "لوحة التحكم" : label}
            </Link>
          );
        })}
      </nav>
      <Link
        href="/account"
        className={clsx(
          "mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
          pathname.startsWith("/account")
            ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100"
            : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900",
        )}
      >
        <UserRound className="size-5" />
        حسابي
      </Link>
      <form action={logout}>
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900">
          <LogOut className="size-5" />
          تسجيل الخروج
        </button>
      </form>
    </aside>
  );
}

export function BottomTabs() {
  const pathname = usePathname();
  return (
    <nav className="no-print pb-safe shrink-0 border-t border-black/5 bg-white md:hidden dark:border-white/10 dark:bg-zinc-950">
      <div className="grid grid-cols-4">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-medium transition",
                active ? "text-brand-600 dark:text-brand-500" : "text-zinc-400",
              )}
            >
              <Icon className="size-6" strokeWidth={active ? 2.4 : 1.8} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
