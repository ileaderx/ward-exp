import type { Metadata } from "next";
import Link from "next/link";
import { English, InfoPage, supportEmail } from "@/components/InfoPage";

export const metadata: Metadata = { title: "الدعم" };

export default function SupportPage() {
  const email = supportEmail();
  return (
    <InfoPage title="الدعم والمساعدة">
      <p>أهلاً بك في «مصاريفي». هنا إجابات أكثر الأسئلة شيوعاً، وإذا احتجت مساعدة إضافية راسلنا.</p>

      <h2>كيف أضيف مصروفاً؟</h2>
      <p>افتح «المصاريف» واضغط زر + ، اكتب المبلغ واختر الفئة ثم اضغط حفظ.</p>

      <h2>كيف أسجّل ديناً أو دفعة؟</h2>
      <p>من «الديون» اضغط + واكتب اسم الشخص والمبلغ واختر «لي عنده» أو «علي له». لتسجيل دفعة افتح صفحة الشخص واضغط «تسجيل دفعة».</p>

      <h2>كيف أحفظ تقريراً أو أشاركه؟</h2>
      <p>من «التقارير» اختر الفترة ثم اضغط زر التنزيل، وتقدر تحفظ ملف Excel في «الملفات» أو ترسله لأي تطبيق.</p>

      <h2>نسيت كلمة المرور</h2>
      <p>{email ? "راسلنا من البريد المسجّل في حسابك وسنساعدك بإعادة تعيينها." : "اطلب من مدير التطبيق إعادة تعيينها لك."}</p>

      <h2>كيف أحذف حسابي؟</h2>
      <p>
        من «حسابي ← حذف الحساب». التفاصيل في <Link href="/delete-account">صفحة حذف الحساب</Link>.
      </p>

      <h2>تواصل معنا</h2>
      <p>{email ? <a href={`mailto:${email}`}>{email}</a> : "من خلال مدير التطبيق."}</p>
      <p>
        <Link href="/privacy">سياسة الخصوصية</Link>
      </p>

      <English>
        <h2 className="!mt-0">Support</h2>
        <p>Welcome to Masarifi. Here are answers to common questions. If you need more help, contact us.</p>
        <h2>How do I add an expense?</h2>
        <p>Open Expenses, tap +, enter the amount, pick a category and save.</p>
        <h2>How do I record a debt or a payment?</h2>
        <p>In Debts, tap +, enter the person&apos;s name and amount, and choose who owes whom. To record a payment, open the person&apos;s page and tap Record payment.</p>
        <h2>How do I save or share a report?</h2>
        <p>In Reports, choose the period and tap the download button. You can save the Excel file to Files or send it to any app.</p>
        <h2>I forgot my password</h2>
        <p>{email ? "Email us from your account's address and we will help you reset it." : "Ask the app's administrator to reset it for you."}</p>
        <h2>How do I delete my account?</h2>
        <p>
          Go to Account → Delete account. See the <Link href="/delete-account">account deletion page</Link> for details.
        </p>
        <h2>Contact</h2>
        <p>{email ? <a href={`mailto:${email}`}>{email}</a> : "Through the app's administrator."}</p>
        <p>
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </English>
    </InfoPage>
  );
}
