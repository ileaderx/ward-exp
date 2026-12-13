// Creates (or refreshes) an account filled with realistic sample data: for the
// store screenshots, and for the demo account that App Review signs in with.
//
//   MONGODB_URI="mongodb+srv://..." DEMO_EMAIL="review@example.com" DEMO_PASSWORD="..." node store/scripts/seed-demo.mjs
//
// Run from the repository root (it uses the website's node_modules). It only
// ever touches the account named by DEMO_EMAIL, and refuses admin accounts.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { MONGODB_URI, DEMO_EMAIL, DEMO_PASSWORD } = process.env;
const DEMO_NAME = process.env.DEMO_NAME || "حساب تجريبي";
if (!MONGODB_URI || !DEMO_EMAIL || !DEMO_PASSWORD) {
  console.error("Set MONGODB_URI, DEMO_EMAIL and DEMO_PASSWORD.");
  process.exit(1);
}
if (DEMO_PASSWORD.length < 8) {
  console.error("DEMO_PASSWORD needs at least 8 characters.");
  process.exit(1);
}

// Dates are stored as UTC midnight of the day in Kuwait, like the app does.
const todayISO = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date());
const day = (offset) => {
  const d = new Date(`${todayISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d;
};
const money = (n) => Math.round(n * 1000) / 1000;

// This month: hand-written so the screenshots read naturally.
const recent = [
  [0, 3.75, "طعام", "قهوة وفطور"],
  [0, 2, "مواصلات", "تاكسي"],
  [-1, 18.25, "بقالة", "الجمعية"],
  [-1, 6.5, "طعام", "غداء مع الأصدقاء"],
  [-2, 7, "بنزين", ""],
  [-3, 4.75, "صحة", "صيدلية"],
  [-4, 9, "ترفيه", "سينما"],
  [-5, 4.25, "طعام", "عشاء"],
  [-6, 27.5, "تسوق", "ملابس الشتاء"],
  [-7, 15, "فواتير", "الإنترنت"],
  [-8, 22.6, "بقالة", ""],
  [-9, 6.5, "بنزين", ""],
  [-10, 30, "عائلة", "هدية عيد ميلاد"],
  [-11, 11.25, "فواتير", "الكهرباء والماء"],
  [-12, 20, "تعليم", "دورة لغة"],
];

// Earlier months: steady, varied spending for the three-month report.
function earlier() {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rows = [];
  for (let offset = -13; offset >= -75; offset--) {
    const d = day(offset);
    if (d.getUTCDate() === 1) rows.push([offset, 300, "إيجار", "إيجار الشهر"]);
    if (rand() < 0.55) rows.push([offset, money(2 + rand() * 6), "طعام", ""]);
    if (rand() < 0.22) rows.push([offset, money(12 + rand() * 14), "بقالة", ""]);
    if (rand() < 0.16) rows.push([offset, money(6 + rand() * 2), "بنزين", ""]);
    if (rand() < 0.06) rows.push([offset, money(15 + rand() * 30), "تسوق", ""]);
    if (rand() < 0.05) rows.push([offset, money(5 + rand() * 10), "ترفيه", ""]);
    if (rand() < 0.03) rows.push([offset, money(3 + rand() * 8), "صحة", ""]);
  }
  return rows;
}

const firstOfMonth = day(0).getUTCDate() === 1 ? 0 : -(day(0).getUTCDate() - 1);
const expenses = [...recent, [firstOfMonth, 300, "إيجار", "إيجار الشهر"], ...earlier()];

function debt(person, direction, amount, dateOffset, dueOffset, payments, note = "") {
  const paid = money(payments.reduce((s, [a]) => s + a, 0));
  return {
    person,
    personKey: person.trim().replace(/\s+/g, " ").toLowerCase(),
    direction,
    amount,
    paid,
    payments: payments.map(([a, off, n]) => ({ _id: new mongoose.Types.ObjectId(), amount: a, date: day(off), note: n ?? "" })),
    note,
    date: day(dateOffset),
    dueDate: dueOffset === null ? null : day(dueOffset),
    settled: money(amount - paid) <= 0,
  };
}

const debts = [
  debt("خالد", "owed_to_me", 150, -20, 7, [[50, -10, "تحويل"]], "سلفة السيارة"),
  debt("محمد العلي", "i_owe", 80, -15, 3, [], "حجز الشاليه"),
  debt("نورة", "owed_to_me", 45, -18, null, [[45, -5, "كاش"]]),
  debt("عبدالله", "owed_to_me", 25.5, -3, null, [], "عشاء الأسبوع الماضي"),
  debt("فهد", "i_owe", 120, -40, 20, [[40, -25, ""], [30, -5, ""]], "جهاز لابتوب"),
];

const uri = MONGODB_URI.trim().replace(/^MONGODB_URI=/, "").replace(/^["']|["']$/g, "");
await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
const db = mongoose.connection.db;
const email = DEMO_EMAIL.trim().toLowerCase();
const now = new Date();
const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

let user = await db.collection("users").findOne({ email });
if (user?.role === "admin") {
  console.error(`${email} is an admin account; use a separate demo email.`);
  process.exit(1);
}
if (user) {
  await db.collection("users").updateOne({ _id: user._id }, { $set: { name: DEMO_NAME, passwordHash, updatedAt: now } });
} else {
  const { insertedId } = await db.collection("users").insertOne({ name: DEMO_NAME, email, passwordHash, role: "user", createdAt: now, updatedAt: now });
  user = { _id: insertedId };
}

await db.collection("expenses").deleteMany({ userId: user._id });
await db.collection("debts").deleteMany({ userId: user._id });
await db.collection("expenses").insertMany(
  expenses.map(([offset, amount, category, note]) => ({ userId: user._id, amount, category, note, date: day(offset), createdAt: now, updatedAt: now })),
);
await db.collection("debts").insertMany(debts.map((d) => ({ userId: user._id, ...d, createdAt: now, updatedAt: now })));

console.log(`Ready: ${email} with ${expenses.length} expenses and ${debts.length} debts.`);
await mongoose.disconnect();
