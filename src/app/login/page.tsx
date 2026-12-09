import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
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
      <LoginForm next={typeof next === "string" ? next : ""} />
    </AuthShell>
  );
}
