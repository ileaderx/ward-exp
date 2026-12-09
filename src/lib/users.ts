import "server-only";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Debt from "@/models/Debt";
import type { UserItem } from "@/lib/types";

// All accounts with how many records each has. Admins only.
export async function listUsers(): Promise<UserItem[]> {
  await requireAdmin();
  await connectDB();
  const [users, expenseCounts, debtCounts] = await Promise.all([
    User.find().sort({ createdAt: 1 }).select("name email role createdAt").lean(),
    Expense.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$userId", n: { $sum: 1 } } }]),
    Debt.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$userId", n: { $sum: 1 } } }]),
  ]);
  const count = (rows: { _id: unknown; n: number }[], id: string) => rows.find((r) => String(r._id) === id)?.n ?? 0;
  return users.map((u) => {
    const id = u._id.toString();
    return {
      id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: (u.createdAt as Date).toISOString(),
      expenses: count(expenseCounts, id),
      debts: count(debtCounts, id),
    };
  });
}
