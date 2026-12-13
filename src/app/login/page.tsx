import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, deleted } = await searchParams;
  return (
    <AuthShell
      title="أهلاً بعودتك"
      subtitle="سجّل دخولك لمتابعة مصاريفك وديونك"
      footer={
        <>
          ما عندك حساب؟{" "}
          <Link href="/signup" className="font-semibold text-brand-600">
            أنشئ حساباً جديداً
          </Link>
        </>
      }
    >
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          تم حذف حسابك وكل بياناته.
        </p>
      )}
      <LoginForm next={typeof next === "string" ? next : ""} />
    </AuthShell>
  );
}
