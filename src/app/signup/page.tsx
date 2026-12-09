import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./SignupForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "إنشاء حساب" };

export default function SignupPage() {
  return (
    <AuthShell
      title="حساب جديد"
      subtitle="سجّل وابدأ تتابع مصاريفك وديونك"
      footer={
        <>
          عندك حساب؟{" "}
          <Link href="/login" className="font-semibold text-brand-600">
            سجّل الدخول
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
