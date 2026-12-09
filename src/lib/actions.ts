"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId, Types } from "mongoose";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isISODay, parseDay } from "@/lib/dates";
import { money, roundMoney } from "@/lib/format";
import type { ActionResult } from "@/lib/types";
import Expense from "@/models/Expense";
import Debt, { DEBT_DIRECTIONS } from "@/models/Debt";
import { personKey } from "@/lib/people";

/* ---------- helpers ---------- */

const amountField = z.coerce
  .number({ error: "أدخل المبلغ" })
  .refine((n) => Number.isFinite(n) && n > 0, "المبلغ لازم يكون أكبر من صفر")
  .refine((n) => n < 1e12, "المبلغ كبير جداً")
  .transform(roundMoney);

const dayField = z.string().refine(isISODay, "اختر تاريخاً صحيحاً");
const noteField = z.string().trim().max(200, "الملاحظة طويلة جداً").default("");

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "تأكد من البيانات المدخلة";
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// Signs the caller in, connects, and hands over their id so every query is
// limited to their own records.
async function guard<T>(fn: (userId: Types.ObjectId) => Promise<T>): Promise<T | ActionResult> {
  const user = await requireUser();
  try {
    await connectDB();
    return await fn(new Types.ObjectId(user.id));
  } catch (err) {
    console.error(err);
    return { ok: false, error: "صار خطأ، حاول مرة ثانية." };
  }
}

/* ---------- expenses ---------- */

const expenseSchema = z.object({
  id: z.string().optional(),
  amount: amountField,
  category: z.string().trim().min(1, "اختر الفئة").max(40, "اسم الفئة طويل جداً"),
  note: noteField,
  date: dayField,
});

export async function saveExpense(formData: FormData): Promise<ActionResult> {
  return guard(async (userId) => {
    const parsed = expenseSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { id, date, ...rest } = parsed.data;
    const values = { ...rest, date: parseDay(date) };

    if (id) {
      if (!isValidObjectId(id)) return { ok: false, error: "المصروف غير موجود" };
      const updated = await Expense.findOneAndUpdate({ _id: id, userId }, values);
      if (!updated) return { ok: false, error: "المصروف غير موجود" };
    } else {
      await Expense.create({ ...values, userId });
    }
    refreshAll();
    return { ok: true, message: id ? "تم تعديل المصروف" : "تمت إضافة المصروف" };
  });
}

export async function deleteExpense(id: string): Promise<ActionResult> {
  return guard(async (userId) => {
    if (!isValidObjectId(id)) return { ok: false, error: "المصروف غير موجود" };
    await Expense.deleteOne({ _id: id, userId });
    refreshAll();
    return { ok: true, message: "تم حذف المصروف" };
  });
}

/* ---------- debts ---------- */

const debtSchema = z.object({
  id: z.string().optional(),
  person: z.string().trim().min(1, "اكتب اسم الشخص").max(60, "الاسم طويل جداً"),
  direction: z.enum(DEBT_DIRECTIONS, { error: "اختر: لي عنده أو علي له" }),
  amount: amountField,
  note: noteField,
  date: dayField,
  dueDate: z.union([z.literal(""), dayField]).default(""),
});

export async function saveDebt(formData: FormData): Promise<ActionResult> {
  return guard(async (userId) => {
    const parsed = debtSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { id, person, date, dueDate, ...rest } = parsed.data;
    const cleanName = person.replace(/\s+/g, " ");
    const values = {
      ...rest,
      person: cleanName,
      personKey: personKey(cleanName),
      date: parseDay(date),
      dueDate: dueDate ? parseDay(dueDate) : null,
    };

    if (id) {
      if (!isValidObjectId(id)) return { ok: false, error: "الدين غير موجود" };
      const debt = await Debt.findOne({ _id: id, userId });
      if (!debt) return { ok: false, error: "الدين غير موجود" };
      if (values.amount < debt.paid) {
        return { ok: false, error: `المبلغ لا يمكن أن يكون أقل من المدفوع (${money(debt.paid)})` };
      }
      debt.set(values);
      debt.settled = roundMoney(debt.amount - debt.paid) <= 0;
      await debt.save();
    } else {
      await Debt.create({ ...values, userId });
    }
    refreshAll();
    return { ok: true, message: id ? "تم تعديل الدين" : "تمت إضافة الدين" };
  });
}

export async function deleteDebt(id: string): Promise<ActionResult> {
  return guard(async (userId) => {
    if (!isValidObjectId(id)) return { ok: false, error: "الدين غير موجود" };
    await Debt.deleteOne({ _id: id, userId });
    refreshAll();
    return { ok: true, message: "تم حذف الدين" };
  });
}

const paymentSchema = z.object({
  debtId: z.string().refine(isValidObjectId, "الدين غير موجود"),
  amount: amountField,
  date: dayField,
  note: noteField,
});

export async function addPayment(formData: FormData): Promise<ActionResult> {
  return guard(async (userId) => {
    const parsed = paymentSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { debtId, amount, date, note } = parsed.data;

    const debt = await Debt.findOne({ _id: debtId, userId });
    if (!debt) return { ok: false, error: "الدين غير موجود" };
    const remaining = roundMoney(debt.amount - debt.paid);
    if (remaining <= 0) return { ok: false, error: "هذا الدين مسدد بالكامل" };
    if (amount > remaining) return { ok: false, error: `الدفعة أكبر من المتبقي (${money(remaining)})` };

    debt.payments.push({ amount, date: parseDay(date), note });
    debt.paid = roundMoney(debt.paid + amount);
    debt.settled = roundMoney(debt.amount - debt.paid) <= 0;
    await debt.save();
    refreshAll();
    return { ok: true, message: debt.settled ? "تم السداد بالكامل 🎉" : "تم تسجيل الدفعة" };
  });
}

export async function deletePayment(debtId: string, paymentId: string): Promise<ActionResult> {
  return guard(async (userId) => {
    if (!isValidObjectId(debtId)) return { ok: false, error: "الدين غير موجود" };
    const debt = await Debt.findOne({ _id: debtId, userId });
    const payment = debt?.payments.id(paymentId);
    if (!debt || !payment) return { ok: false, error: "الدفعة غير موجودة" };
    debt.paid = roundMoney(Math.max(0, debt.paid - payment.amount));
    payment.deleteOne();
    debt.settled = roundMoney(debt.amount - debt.paid) <= 0;
    await debt.save();
    refreshAll();
    return { ok: true, message: "تم حذف الدفعة" };
  });
}
