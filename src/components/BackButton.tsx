"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

// Pages outside the app shell need their own way back: the app installed on a
// phone has no browser back button.
export function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      aria-label="رجوع"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-600 ring-1 ring-black/5 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-white/10"
    >
      <ArrowRight className="size-5" />
    </button>
  );
}
