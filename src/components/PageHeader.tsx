import Link from "next/link";
import { UserRound } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  action,
  account = true,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  account?: boolean;
}) {
  return (
    <header className="flex items-end justify-between gap-3 pt-6 pb-5 md:pt-10">
      <div className="min-w-0">
        {subtitle && <p className="truncate text-sm font-medium text-zinc-500">{subtitle}</p>}
        <h1 className="truncate text-[28px] leading-tight font-bold">{title}</h1>
      </div>
      <div className="no-print flex shrink-0 items-center gap-2">
        {action}
        {account && (
          <Link
            href="/account"
            className="flex size-10 items-center justify-center rounded-full bg-white text-zinc-500 ring-1 ring-black/5 md:hidden dark:bg-zinc-900 dark:ring-white/10"
            aria-label="حسابي"
          >
            <UserRound className="size-[18px]" />
          </Link>
        )}
      </div>
    </header>
  );
}
