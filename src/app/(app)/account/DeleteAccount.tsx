"use client";

import { useActionState, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteMyAccount } from "@/lib/account-actions";
import { FormError } from "@/components/AuthShell";
import { Label } from "@/components/Field";
import { PasswordInput } from "@/components/PasswordInput";

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteMyAccount, undefined);

  return (
    <section id="delete" className="mt-8 rounded-2xl p-5 ring-1 ring-rose-200 dark:ring-rose-900/60">
      <h2 className="flex items-center gap-2 font-bold text-rose-600">
        <Trash2 className="size-5" />
        حذف الحساب
      </h2>
      <p className="mt-1 text-sm text-zinc-500">يحذف حسابك وكل مصاريفك وديونك نهائياً، وما في طريقة لاسترجاعها.</p>
      {open ? (
        <form action={action} className="mt-4 space-y-3">
          <label className="block">
            <Label>اكتب كلمة المرور للتأكيد</Label>
            <PasswordInput />
          </label>
          <FormError message={state?.error} />
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="btn flex-1 bg-rose-600 py-3 text-white hover:bg-rose-700">
              {pending && <Loader2 className="size-4 animate-spin" />}
              حذف حسابي نهائياً
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-5">
              إلغاء
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="btn mt-4 w-full bg-rose-50 py-3 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          حذف حسابي
        </button>
      )}
    </section>
  );
}
