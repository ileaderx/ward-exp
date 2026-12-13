import type { Metadata } from "next";
import Link from "next/link";
import { English, InfoPage, supportEmail } from "@/components/InfoPage";

export const metadata: Metadata = { title: "سياسة الخصوصية" };

export default function PrivacyPage() {
  const email = supportEmail();
  return (
    <InfoPage title="سياسة الخصوصية" updated="آخر تحديث: 13 ديسمبر 2026">
      <p>
        تطبيق «مصاريفي» يساعدك تسجّل مصاريفك اليومية وديونك وتشوف تقارير عنها. نحترم خصوصيتك، ونجمع أقل قدر ممكن من البيانات، وفقط لتشغيل التطبيق لك.
      </p>

      <h2>البيانات التي نجمعها</h2>
      <ul>
        <li>
          <b>بيانات الحساب:</b> اسمك وبريدك الإلكتروني، وكلمة المرور تُحفظ مشفّرة بطريقة لا تسمح لأحد بقراءتها.
        </li>
        <li>
          <b>ما تدخله أنت:</b> المصاريف (المبلغ والفئة والملاحظة والتاريخ) والديون (اسم الشخص والمبلغ والدفعات والمواعيد والملاحظات).
        </li>
        <li>
          <b>ملف تعريف ارتباط (كوكي) واحد:</b> لإبقائك مسجّلاً الدخول، ولا يُستخدم لأي غرض آخر.
        </li>
      </ul>
      <p>لا نجمع موقعك ولا جهات اتصالك ولا صورك، ولا يحتوي التطبيق على إعلانات أو أدوات تتبّع أو تحليلات من جهات خارجية.</p>

      <h2>كيف نستخدم البيانات</h2>
      <p>نستخدم بياناتك فقط لعرض مصاريفك وديونك وتقاريرك لك. لا نبيع بياناتك، ولا نشاركها مع أي جهة لأغراض إعلانية أو تسويقية.</p>

      <h2>أين تُحفظ البيانات ومن يراها</h2>
      <p>
        تُحفظ البيانات في قاعدة بيانات سحابية لدى MongoDB Atlas، والتطبيق مستضاف لدى Vercel، وكل الاتصال مشفّر عبر HTTPS. كل مستخدم يرى بياناته فقط. مدير التطبيق يرى قائمة الحسابات (الاسم والبريد وعدد السجلات) لإدارتها، ولا يرى تفاصيل مصاريفك
        أو ديونك داخل التطبيق.
      </p>

      <h2>الاحتفاظ بالبيانات وحذفها</h2>
      <p>
        نحتفظ ببياناتك ما دام حسابك موجوداً. تقدر تحذف أي مصروف أو دين بأي وقت، وتقدر تحذف حسابك مع كل بياناته نهائياً من «حسابي ← حذف الحساب»، أو بالطريقة الموضحة في <Link href="/delete-account">صفحة حذف الحساب</Link>. الحذف فوري ولا يمكن
        التراجع عنه.
      </p>

      <h2>الأمان</h2>
      <p>كلمات المرور مشفّرة، والجلسات موقّعة رقمياً، والاتصال كله عبر HTTPS.</p>

      <h2>الأطفال</h2>
      <p>التطبيق غير موجّه للأطفال دون 13 سنة، ولا نجمع بياناتهم عن قصد.</p>

      <h2>التغييرات على هذه السياسة</h2>
      <p>إذا غيّرنا هذه السياسة ننشر النسخة الجديدة هنا مع تاريخ التحديث.</p>

      <h2>التواصل</h2>
      <p>
        لأي سؤال عن خصوصيتك:{" "}
        {email ? <a href={`mailto:${email}`}>{email}</a> : <Link href="/support">صفحة الدعم</Link>}
      </p>

      <English>
        <h2 className="!mt-0">Privacy Policy</h2>
        <p>
          Masarifi (مصاريفي) helps you record your daily expenses and debts and see reports about them. We collect as little data as possible, and only to run the app for
          you.
        </p>
        <h2>Data we collect</h2>
        <ul>
          <li>
            <b>Account data:</b> your name and email address. Your password is stored as a one-way hash that nobody can read.
          </li>
          <li>
            <b>What you enter:</b> expenses (amount, category, note, date) and debts (person&apos;s name, amount, payments, due dates, notes).
          </li>
          <li>
            <b>One cookie:</b> to keep you signed in. It is not used for anything else.
          </li>
        </ul>
        <p>We do not collect your location, contacts or photos. The app has no ads, and no third-party tracking or analytics.</p>
        <h2>How we use data</h2>
        <p>Only to show you your own expenses, debts and reports. We do not sell your data or share it with anyone for advertising or marketing.</p>
        <h2>Where data is stored and who can see it</h2>
        <p>
          Data is stored in a MongoDB Atlas cloud database, and the app is hosted on Vercel. All traffic is encrypted with HTTPS. Each user sees only their own data. The
          app&apos;s administrator sees the list of accounts (name, email and number of records) to manage them, but not the details of your expenses or debts in the app.
        </p>
        <h2>Retention and deletion</h2>
        <p>
          We keep your data while your account exists. You can delete any expense or debt at any time, and delete your account with all of its data from Account →
          Delete account, or as described on the <Link href="/delete-account">account deletion page</Link>. Deletion is immediate and cannot be undone.
        </p>
        <h2>Security</h2>
        <p>Passwords are hashed, sessions are signed, and all traffic uses HTTPS.</p>
        <h2>Children</h2>
        <p>The app is not directed at children under 13, and we do not knowingly collect their data.</p>
        <h2>Changes</h2>
        <p>If we change this policy, we will post the new version here with its date.</p>
        <h2>Contact</h2>
        <p>Questions about your privacy: {email ? <a href={`mailto:${email}`}>{email}</a> : <Link href="/support">support page</Link>}</p>
      </English>
    </InfoPage>
  );
}
