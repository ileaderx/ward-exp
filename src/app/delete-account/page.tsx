import type { Metadata } from "next";
import Link from "next/link";
import { English, InfoPage, supportEmail } from "@/components/InfoPage";

export const metadata: Metadata = { title: "حذف الحساب" };

// Google Play asks for a web page where people can delete their account
// without installing the app.
export default function DeleteAccountPage() {
  const email = supportEmail();
  const signIn = `/login?next=${encodeURIComponent("/account#delete")}`;
  return (
    <InfoPage title="حذف الحساب">
      <p>تقدر تحذف حسابك في «مصاريفي» مع كل بياناته بأي وقت، من التطبيق أو من المتصفح.</p>

      <h2>من التطبيق أو المتصفح</h2>
      <ol>
        <li>سجّل الدخول.</li>
        <li>افتح «حسابي» من أيقونة الشخص أعلى الصفحة.</li>
        <li>انزل لأسفل الصفحة واضغط «حذف حسابي».</li>
        <li>اكتب كلمة المرور واضغط «حذف حسابي نهائياً».</li>
      </ol>
      <p>
        <Link href={signIn} className="btn mt-2 inline-flex bg-rose-600 !text-white">
          سجّل الدخول لحذف حسابك
        </Link>
      </p>

      <h2>ما الذي يُحذف</h2>
      <p>الاسم والبريد الإلكتروني وكلمة المرور، وكل المصاريف والديون والدفعات المسجّلة في الحساب. يتم الحذف فوراً ونهائياً ولا يمكن استرجاعه، ولا نحتفظ بأي بيانات من الحساب بعد حذفه.</p>

      {email && (
        <>
          <h2>ما تقدر تسجّل الدخول؟</h2>
          <p>
            راسلنا من البريد المسجّل في حسابك على <a href={`mailto:${email}?subject=${encodeURIComponent("حذف الحساب")}`}>{email}</a> بعنوان «حذف الحساب»، وسنحذفه خلال 7 أيام.
          </p>
        </>
      )}

      <English>
        <h2 className="!mt-0">Delete your account</h2>
        <p>You can delete your Masarifi account and all of its data at any time, in the app or in a web browser.</p>
        <h2>Steps</h2>
        <ol>
          <li>Sign in.</li>
          <li>Open Account from the person icon at the top of the page.</li>
          <li>Scroll to the bottom and tap Delete my account.</li>
          <li>Enter your password and confirm.</li>
        </ol>
        <p>
          <Link href={signIn}>Sign in to delete your account</Link>
        </p>
        <h2>What is deleted</h2>
        <p>
          Your name, email address and password, and every expense, debt and payment in the account. Deletion is immediate and permanent, and we keep no data from the
          account after it is deleted.
        </p>
        {email && (
          <>
            <h2>Can&apos;t sign in?</h2>
            <p>
              Email <a href={`mailto:${email}?subject=${encodeURIComponent("Delete account")}`}>{email}</a> from your account&apos;s address with the subject &quot;Delete
              account&quot;, and we will delete it within 7 days.
            </p>
          </>
        )}
      </English>
    </InfoPage>
  );
}
