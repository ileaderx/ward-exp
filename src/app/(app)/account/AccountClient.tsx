"use client";

import { useRef } from "react";
import { KeyRound, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { changePassword, logout, updateProfile } from "@/lib/account-actions";
import type { CurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { LegalLinks } from "@/components/AuthShell";
import { Label } from "@/components/Field";
import { PasswordInput } from "@/components/PasswordInput";
import { useSubmit } from "@/components/useSubmit";
import { AppLockSetting } from "./AppLockSetting";

export function AccountClient({ me }: { me: CurrentUser }) {
  const profile = useSubmit();
  const password = useSubmit();
  const passwordForm = useRef<HTMLFormElement>(null);

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <div className="mb-5 flex items-center gap-3">
          <Avatar name={me.name} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{me.name}</p>
            <p className="flex items-center gap-1 text-sm text-zinc-500">
              {me.role === "admin" && <ShieldCheck className="size-4 text-brand-600" />}
              {me.role === "admin" ? "مدير" : "مستخدم"}
            </p>
          </div>
        </div>
        <form action={(fd) => profile.run(() => updateProfile(fd))} className="flex items-end gap-3">
          <label className="block min-w-0 flex-1">
            <Label>الاسم</Label>
            <input name="name" defaultValue={me.name} required maxLength={60} className="field" />
          </label>
          <button type="submit" disabled={profile.pending} className="btn-ghost shrink-0 px-5">
            {profile.pending && <Loader2 className="size-4 animate-spin" />}
            حفظ
          </button>
        </form>
      </section>

      <AppLockSetting />

      <section className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 font-bold">
          <KeyRound className="size-5 text-zinc-400" />
          تغيير كلمة المرور
        </h2>
        <form
          ref={passwordForm}
          action={(fd) => password.run(() => changePassword(fd), () => passwordForm.current?.reset())}
          className="space-y-3"
        >
          <label className="block">
            <Label>كلمة المرور الحالية</Label>
            <PasswordInput name="current" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block min-w-0">
              <Label hint="8 أحرف على الأقل">الجديدة</Label>
              <PasswordInput autoComplete="new-password" minLength={8} />
            </label>
            <label className="block min-w-0">
              <Label>تأكيد الجديدة</Label>
              <PasswordInput name="confirm" autoComplete="new-password" minLength={8} />
            </label>
          </div>
          <button type="submit" disabled={password.pending} className="btn-primary w-full py-3">
            {password.pending && <Loader2 className="size-4 animate-spin" />}
            تغيير كلمة المرور
          </button>
        </form>
      </section>

      <form action={logout}>
        <button className="card flex w-full items-center justify-center gap-2 p-4 font-semibold text-rose-600">
          <LogOut className="size-5" />
          تسجيل الخروج
        </button>
      </form>
      <LegalLinks />
    </div>
  );
}
