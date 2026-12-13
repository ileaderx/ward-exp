"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, UserPlus } from "lucide-react";
import { signup } from "@/lib/account-actions";
import { PasswordInput } from "@/components/PasswordInput";
import { FormError } from "@/components/AuthShell";

const labelClass = "mb-1.5 block text-sm font-medium text-zinc-600 dark:text-zinc-300";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  // React clears the form after each submit; the key brings back what was typed.
  const key = `${state?.name}|${state?.email}`;

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className={labelClass}>الاسم</span>
        <input name="name" key={`n${key}`} defaultValue={state?.name} autoComplete="name" required maxLength={60} className="field" placeholder="اسمك" />
      </label>
      <label className="block">
        <span className={labelClass}>البريد الإلكتروني</span>
        <input name="email" key={`e${key}`} defaultValue={state?.email} type="email" autoComplete="email" inputMode="email" required className="field" placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className={labelClass}>كلمة المرور</span>
        <PasswordInput autoComplete="new-password" minLength={8} placeholder="8 أحرف على الأقل" />
      </label>
      <label className="block">
        <span className={labelClass}>تأكيد كلمة المرور</span>
        <PasswordInput name="confirm" autoComplete="new-password" minLength={8} />
      </label>
      <FormError message={state?.error} />
      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5 text-base">
        {pending ? <Loader2 className="size-5 animate-spin" /> : <UserPlus className="size-5" />}
        إنشاء الحساب
      </button>
      <p className="text-center text-xs text-zinc-500">
        بإنشاء الحساب أنت توافق على{" "}
        <Link href="/privacy" className="font-semibold text-brand-600">
          سياسة الخصوصية
        </Link>
      </p>
    </form>
  );
}
