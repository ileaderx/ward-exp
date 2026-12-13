"use client";

import { useEffect, useState } from "react";
import { Loader2, RotateCw, Stethoscope } from "lucide-react";

type Check = { state: "idle" | "checking" } | { state: "done"; ok: boolean; text: string };

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  const [check, setCheck] = useState<Check>({ state: "idle" });

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Shows the result here instead of opening /api/health: the app installed on
  // a phone has no back button to return from a raw page.
  async function runCheck() {
    setCheck({ state: "checking" });
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const body = (await res.json()) as { ok?: boolean; hint?: string; error?: string | { message?: string } };
      if (body.ok) return setCheck({ state: "done", ok: true, text: "الاتصال بقاعدة البيانات سليم. جرّب مرة ثانية." });
      const detail = typeof body.error === "string" ? body.error : body.error?.message;
      setCheck({ state: "done", ok: false, text: [body.hint, detail].filter(Boolean).join("\n") || "تعذّر الفحص." });
    } catch {
      setCheck({ state: "done", ok: false, text: "ما في اتصال بالإنترنت أو الخادم لا يستجيب." });
    }
  }

  return (
    <div className="flex min-h-[70dvh] items-center justify-center">
      <div className="card w-full max-w-sm p-6 text-center">
        <div className="mb-3 text-5xl">⚠️</div>
        <h1 className="text-lg font-bold">صار خطأ أثناء تحميل الصفحة</h1>
        <p className="mt-1 text-sm text-zinc-500">غالباً مشكلة في الاتصال بقاعدة البيانات. جرّب مرة ثانية، أو افحص الاتصال لتعرف السبب.</p>
        <div className="mt-5 flex flex-col gap-2">
          <button onClick={() => retry()} className="btn-primary">
            <RotateCw className="size-4" />
            حاول مرة ثانية
          </button>
          <button onClick={runCheck} disabled={check.state === "checking"} className="btn-ghost">
            {check.state === "checking" ? <Loader2 className="size-4 animate-spin" /> : <Stethoscope className="size-4" />}
            فحص الاتصال
          </button>
        </div>
        {check.state === "done" && (
          <p
            role="status"
            className={`mt-4 rounded-xl px-4 py-3 text-start text-sm whitespace-pre-line ${
              check.ok ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
            }`}
          >
            {check.text}
          </p>
        )}
      </div>
    </div>
  );
}
