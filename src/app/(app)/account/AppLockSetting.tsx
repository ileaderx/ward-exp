"use client";

import { useEffect, useState } from "react";
import { Fingerprint } from "lucide-react";
import { appLockEnabled, biometricName, setAppLockEnabled, verifyOwner } from "@/lib/native";
import { useToast } from "@/components/Toast";

// Shown only in the iPhone/Android app on phones with Face ID or a fingerprint.
export function AppLockSetting() {
  const toast = useToast();
  const [method, setMethod] = useState<string | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    let active = true;
    biometricName().then((name) => {
      if (!active || !name) return;
      setMethod(name);
      setOn(appLockEnabled());
    });
    return () => {
      active = false;
    };
  }, []);

  if (!method) return null;

  async function toggle() {
    const next = !on;
    try {
      // Check it works before relying on it.
      await verifyOwner(next ? `تفعيل القفل بـ ${method}` : "إيقاف القفل");
    } catch {
      return;
    }
    setAppLockEnabled(next);
    setOn(next);
    toast(next ? `صار التطبيق يقفل بـ ${method}` : "تم إيقاف القفل");
  }

  return (
    <section className="card flex items-center gap-3 p-5">
      <Fingerprint className="size-6 shrink-0 text-brand-600" />
      <div className="min-w-0 flex-1">
        <p className="font-bold">قفل التطبيق بـ {method}</p>
        <p className="text-sm text-zinc-500">يطلب {method} عند فتح التطبيق</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={`قفل التطبيق بـ ${method}`}
        onClick={toggle}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? "bg-brand-600" : "bg-zinc-300 dark:bg-zinc-700"}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${on ? "start-7" : "start-1"}`} />
      </button>
    </section>
  );
}
