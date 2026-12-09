"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { login } from "@/lib/account-actions";
import { PasswordInput } from "@/components/PasswordInput";
import { FormError } from "@/components/AuthShell";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-zinc-300">البريد الإلكتروني</span>
        <input name="email" type="email" defaultValue={state?.email} key={state?.email} autoComplete="email" inputMode="email" required className="field" placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-zinc-300">كلمة المرور</span>
        <PasswordInput />
      </label>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5 text-base">
        {pending ? <Loader2 className="size-5 animate-spin" /> : <LogIn className="size-5" />}
        دخول
      </button>
    </form>
  );
}
