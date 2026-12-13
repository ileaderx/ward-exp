import { AppIconArt } from "@/components/AppIcon";
import { BackButton } from "@/components/BackButton";

// Frame of the public pages (privacy policy, support, account deletion) that
// the app stores link to. Arabic first, then English for the store reviewers.
export function InfoPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="pt-safe pb-safe min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-[#f5f6fa]/95 backdrop-blur dark:border-white/10 dark:bg-[#0b0c10]/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <BackButton />
          <div className="size-8 overflow-hidden rounded-lg">
            <AppIconArt size={32} rounded />
          </div>
          <h1 className="truncate text-lg font-bold">{title}</h1>
        </div>
      </header>
      <main className="doc mx-auto max-w-2xl px-4 py-6">
        {updated && <p className="text-sm text-zinc-500">{updated}</p>}
        {children}
      </main>
    </div>
  );
}

// English half of a page, laid out left to right.
export function English({ children }: { children: React.ReactNode }) {
  return (
    <section dir="ltr" lang="en" className="mt-12 border-t border-black/10 pt-8 dark:border-white/10">
      {children}
    </section>
  );
}

export function supportEmail() {
  const email = process.env.SUPPORT_EMAIL?.trim();
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}
