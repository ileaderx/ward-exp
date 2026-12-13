"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAdmin, requireUser, startSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { SESSION_COOKIE } from "@/lib/session";
import { safeNextPath } from "@/lib/paths";
import type { ActionResult } from "@/lib/types";
import User, { USER_ROLES } from "@/models/User";
import Expense from "@/models/Expense";
import Debt from "@/models/Debt";

export type AuthFormState = { error?: string; email?: string; name?: string } | undefined;

const GENERIC_ERROR = "صار خطأ، حاول مرة ثانية.";

const nameField = z.string().trim().min(1, "اكتب الاسم").max(60, "الاسم طويل جداً").transform((s) => s.replace(/\s+/g, " "));
const emailField = z.string().trim().toLowerCase().max(120, "البريد طويل جداً").pipe(z.email("البريد الإلكتروني غير صحيح"));
const passwordField = z.string().min(8, "كلمة المرور لازم تكون 8 أحرف على الأقل").max(100, "كلمة المرور طويلة جداً");

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "تأكد من البيانات المدخلة";
}

function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

function sameText(a: string, b: string) {
  // Hashing first gives equal-length buffers, which timingSafeEqual requires.
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

function adminEmail() {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}


function isDuplicateKey(err: unknown) {
  return (err as { code?: number }).code === 11000;
}

const EMAIL_TAKEN = "هذا البريد مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك.";

// The unique index on email is the final guard; this check gives the clear
// message even before the index has been built on a fresh database.
async function emailTaken(email: string) {
  return Boolean(await User.exists({ email }));
}

// Slows down password guessing.
const pause = () => new Promise((r) => setTimeout(r, 800));

/* ---------- sign in / sign up ---------- */

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "أدخل البريد الإلكتروني وكلمة المرور.", email };

  let userId: string | null = null;
  try {
    await connectDB();
    const user = await User.findOne({ email }).select("passwordHash");
    if (user) {
      if (await bcrypt.compare(password, user.passwordHash)) userId = user._id.toString();
    } else if (adminEmail() && process.env.ADMIN_PASSWORD && sameText(email, adminEmail()) && sameText(password, process.env.ADMIN_PASSWORD)) {
      // First sign-in of the owner: create their admin account from the env
      // credentials and give it the records saved before accounts existed.
      const admin = await User.create({ name: "المدير", email, passwordHash: await hashPassword(password), role: "admin" });
      userId = admin._id.toString();
      await Promise.all([
        Expense.updateMany({ userId: { $exists: false } }, { $set: { userId: admin._id } }),
        Debt.updateMany({ userId: { $exists: false } }, { $set: { userId: admin._id } }),
      ]);
    }
  } catch (err) {
    console.error(err);
    return { error: GENERIC_ERROR, email };
  }

  if (!userId) {
    await pause();
    return { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", email };
  }
  await startSession(userId);
  redirect(safeNextPath(formData.get("next")));
}

const signupSchema = z
  .object({ name: nameField, email: emailField, password: passwordField, confirm: z.string() })
  .refine((d) => d.password === d.confirm, "كلمتا المرور غير متطابقتين");

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "").trim() };
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error), ...raw };
  const { name, email, password } = parsed.data;

  // The owner's address is kept for their first sign-in, which claims the existing records.
  if (adminEmail() && email === adminEmail()) return { error: EMAIL_TAKEN, ...raw };

  let userId: string;
  try {
    await connectDB();
    if (await emailTaken(email)) return { error: EMAIL_TAKEN, ...raw };
    const user = await User.create({ name, email, passwordHash: await hashPassword(password), role: "user" });
    userId = user._id.toString();
  } catch (err) {
    if (isDuplicateKey(err)) return { error: EMAIL_TAKEN, ...raw };
    console.error(err);
    return { error: GENERIC_ERROR, ...raw };
  }
  await startSession(userId);
  redirect("/dashboard");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}

/* ---------- own account ---------- */

async function run(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    await connectDB();
    return await fn();
  } catch (err) {
    if (isDuplicateKey(err)) return { ok: false, error: "هذا البريد مستخدم لحساب آخر" };
    console.error(err);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = nameField.safeParse(formData.get("name") ?? "");
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  return run(async () => {
    await User.updateOne({ _id: me.id }, { name: parsed.data });
    revalidatePath("/", "layout");
    return { ok: true, message: "تم حفظ الاسم" };
  });
}

const passwordSchema = z
  .object({ current: z.string().min(1, "أدخل كلمة المرور الحالية"), password: passwordField, confirm: z.string() })
  .refine((d) => d.password === d.confirm, "كلمتا المرور غير متطابقتين");

export async function changePassword(formData: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  return run(async () => {
    const user = await User.findById(me.id).select("passwordHash");
    if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
      await pause();
      return { ok: false, error: "كلمة المرور الحالية غير صحيحة" };
    }
    user.passwordHash = await hashPassword(parsed.data.password);
    await user.save();
    return { ok: true, message: "تم تغيير كلمة المرور" };
  });
}

// The App Store and Google Play require that people can delete their account
// from inside the app. Everything they saved goes with it.
export async function deleteMyAccount(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const me = await requireUser();
  const password = String(formData.get("password") ?? "");
  if (!password) return { error: "أدخل كلمة المرور للتأكيد" };
  try {
    await connectDB();
    const user = await User.findById(me.id).select("passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      await pause();
      return { error: "كلمة المرور غير صحيحة" };
    }
    await Promise.all([Expense.deleteMany({ userId: user._id }), Debt.deleteMany({ userId: user._id })]);
    await User.deleteOne({ _id: user._id });
  } catch (err) {
    console.error(err);
    return { error: GENERIC_ERROR };
  }
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login?deleted=1");
}

/* ---------- managing users (admins only) ---------- */

const newUserSchema = z.object({
  name: nameField,
  email: emailField,
  password: passwordField,
  role: z.enum(USER_ROLES, { error: "اختر نوع الحساب" }),
});

export async function createUser(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = newUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { password, ...rest } = parsed.data;
  return run(async () => {
    if (rest.email === adminEmail() || (await emailTaken(rest.email))) return { ok: false, error: "هذا البريد مستخدم لحساب آخر" };
    await User.create({ ...rest, passwordHash: await hashPassword(password) });
    revalidatePath("/account");
    return { ok: true, message: "تمت إضافة المستخدم" };
  });
}

const resetSchema = z.object({ id: z.string().refine(isValidObjectId, "المستخدم غير موجود"), password: passwordField });

export async function resetUserPassword(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = resetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  return run(async () => {
    const res = await User.updateOne({ _id: parsed.data.id }, { passwordHash: await hashPassword(parsed.data.password) });
    if (!res.matchedCount) return { ok: false, error: "المستخدم غير موجود" };
    return { ok: true, message: "تم تعيين كلمة المرور الجديدة" };
  });
}

export async function setUserRole(id: string, role: string): Promise<ActionResult> {
  const me = await requireAdmin();
  if (!isValidObjectId(id)) return { ok: false, error: "المستخدم غير موجود" };
  if (id === me.id) return { ok: false, error: "ما فيك تغيّر صلاحية حسابك" };
  const parsed = z.enum(USER_ROLES).safeParse(role);
  if (!parsed.success) return { ok: false, error: "نوع حساب غير صحيح" };
  return run(async () => {
    const res = await User.updateOne({ _id: id }, { role: parsed.data });
    if (!res.matchedCount) return { ok: false, error: "المستخدم غير موجود" };
    revalidatePath("/account");
    return { ok: true, message: parsed.data === "admin" ? "صار مديراً" : "صار مستخدماً عادياً" };
  });
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const me = await requireAdmin();
  if (!isValidObjectId(id)) return { ok: false, error: "المستخدم غير موجود" };
  if (id === me.id) return { ok: false, error: "ما فيك تحذف حسابك" };
  return run(async () => {
    const res = await User.deleteOne({ _id: id });
    if (!res.deletedCount) return { ok: false, error: "المستخدم غير موجود" };
    // Their records go with them; nobody else can see them anyway.
    await Promise.all([Expense.deleteMany({ userId: id }), Debt.deleteMany({ userId: id })]);
    revalidatePath("/account");
    return { ok: true, message: "تم حذف المستخدم وبياناته" };
  });
}
