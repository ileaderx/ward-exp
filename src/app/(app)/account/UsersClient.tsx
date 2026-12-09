"use client";

import { useState } from "react";
import { KeyRound, Loader2, Shield, ShieldOff, Trash2, UserPlus, Users } from "lucide-react";
import { createUser, deleteUser, resetUserPassword, setUserRole } from "@/lib/account-actions";
import type { UserItem } from "@/lib/types";
import { Avatar } from "@/components/Avatar";
import { Label } from "@/components/Field";
import { PasswordInput } from "@/components/PasswordInput";
import { Sheet } from "@/components/Sheet";
import { useSubmit } from "@/components/useSubmit";

type Mode = { kind: "add" } | { kind: "reset"; user: UserItem } | null;

export function UsersClient({ users, meId }: { users: UserItem[]; meId: string }) {
  const [mode, setMode] = useState<Mode>(null);
  const { pending, run } = useSubmit();
  const close = () => setMode(null);

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Users className="size-5 text-zinc-400" />
          المستخدمون <span className="text-sm font-medium text-zinc-400 tabular">({users.length})</span>
        </h2>
        <button onClick={() => setMode({ kind: "add" })} className="btn-primary px-3 py-2.5">
          <UserPlus className="size-4" />
          إضافة مستخدم
        </button>
      </div>

      <ul className="card divide-y divide-black/5 dark:divide-white/10">
        {users.map((u) => {
          const self = u.id === meId;
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-3 p-4">
              <Avatar name={u.name} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate font-semibold">
                  {u.name}
                  {u.role === "admin" && <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">مدير</span>}
                  {self && <span className="text-xs font-normal text-zinc-400">(أنت)</span>}
                </p>
                <p className="truncate text-sm text-zinc-500" dir="ltr" style={{ textAlign: "right" }}>
                  {u.email}
                </p>
                <p className="text-xs text-zinc-400">
                  <span className="tabular">{u.expenses}</span> مصروف · <span className="tabular">{u.debts}</span> دين
                </p>
              </div>
              {!self && (
                <div className="flex shrink-0 gap-1.5">
                  <IconButton label="كلمة مرور جديدة" onClick={() => setMode({ kind: "reset", user: u })}>
                    <KeyRound className="size-4" />
                  </IconButton>
                  <IconButton
                    label={u.role === "admin" ? "إزالة صلاحية المدير" : "جعله مديراً"}
                    disabled={pending}
                    onClick={() => run(() => setUserRole(u.id, u.role === "admin" ? "user" : "admin"))}
                  >
                    {u.role === "admin" ? <ShieldOff className="size-4" /> : <Shield className="size-4" />}
                  </IconButton>
                  <IconButton
                    label="حذف المستخدم"
                    danger
                    disabled={pending}
                    onClick={() => confirm(`حذف ${u.name} مع كل مصاريفه وديونه؟ لا يمكن التراجع.`) && run(() => deleteUser(u.id))}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <Sheet open={mode !== null} onClose={close} title={mode?.kind === "reset" ? `كلمة مرور جديدة لـ ${mode.user.name}` : "مستخدم جديد"}>
        {mode?.kind === "add" && <AddUserForm onDone={close} />}
        {mode?.kind === "reset" && <ResetForm user={mode.user} onDone={close} />}
      </Sheet>
    </section>
  );
}

function IconButton({ label, onClick, children, danger, disabled }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex size-9 items-center justify-center rounded-full bg-zinc-100 transition disabled:opacity-50 dark:bg-zinc-800 ${danger ? "text-rose-600" : "text-zinc-600 dark:text-zinc-300"}`}
    >
      {children}
    </button>
  );
}

function AddUserForm({ onDone }: { onDone: () => void }) {
  const { pending, run } = useSubmit();
  return (
    <form action={(fd) => run(() => createUser(fd), onDone)} className="space-y-4">
      <label className="block">
        <Label>الاسم</Label>
        <input name="name" required maxLength={60} autoComplete="off" className="field" />
      </label>
      <label className="block">
        <Label>البريد الإلكتروني</Label>
        <input name="email" type="email" required inputMode="email" autoComplete="off" className="field" placeholder="name@example.com" />
      </label>
      <label className="block">
        <Label hint="8 أحرف على الأقل">كلمة المرور</Label>
        <PasswordInput autoComplete="new-password" minLength={8} />
      </label>
      <fieldset>
        <Label>نوع الحساب</Label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "user", label: "مستخدم" },
            { value: "admin", label: "مدير" },
          ].map((r) => (
            <label key={r.value} className="cursor-pointer">
              <input type="radio" name="role" value={r.value} defaultChecked={r.value === "user"} className="peer sr-only" />
              <span className="block rounded-xl bg-zinc-100 py-3 text-center text-sm font-semibold text-zinc-600 ring-2 ring-transparent transition peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-checked:ring-brand-500 dark:bg-zinc-800 dark:text-zinc-300 dark:peer-checked:bg-brand-500/15 dark:peer-checked:text-brand-100">
                {r.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-zinc-500">المدير يقدر يضيف ويحذف المستخدمين. كل مستخدم يشوف مصاريفه وديونه فقط.</p>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5 text-base">
        {pending && <Loader2 className="size-5 animate-spin" />}
        إضافة
      </button>
    </form>
  );
}

function ResetForm({ user, onDone }: { user: UserItem; onDone: () => void }) {
  const { pending, run } = useSubmit();
  return (
    <form action={(fd) => run(() => resetUserPassword(fd), onDone)} className="space-y-4">
      <input type="hidden" name="id" value={user.id} />
      <label className="block">
        <Label hint="8 أحرف على الأقل">كلمة المرور الجديدة</Label>
        <PasswordInput autoComplete="new-password" minLength={8} />
      </label>
      <p className="text-xs text-zinc-500">أعطِ {user.name} كلمة المرور الجديدة، ويقدر يغيّرها من صفحة حسابي.</p>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5 text-base">
        {pending && <Loader2 className="size-5 animate-spin" />}
        حفظ
      </button>
    </form>
  );
}
