import Link from "next/link";
import { AppIconArt } from "@/components/AppIcon";

// Shared frame of the sign-in and sign-up pages.
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <main className="pt-safe pb-safe flex min-h-dvh items-center justify-center px-5 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 size-16 overflow-hidden rounded-2xl shadow-lg shadow-brand-600/30">
            <AppIconArt size={64} rounded />
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
        </div>
        <div className="card p-6">{children}</div>
        <p className="mt-6 text-center text-sm text-zinc-500">{footer}</p>
        <LegalLinks className="mt-4" />
      </div>
    </main>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
      {message}
    </p>
  );
}

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <p className={`flex justify-center gap-4 text-xs text-zinc-400 ${className}`}>
      <Link href="/privacy">سياسة الخصوصية</Link>
      <Link href="/support">الدعم</Link>
    </p>
  );
}
