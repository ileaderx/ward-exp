import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession } from "@/lib/session";
import User, { type UserRole } from "@/models/User";

export type CurrentUser = { id: string; name: string; email: string; role: UserRole };

// Cached per request: the layout, the page and the data helpers all ask for it.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session || !isValidObjectId(session.userId)) return null;
  await connectDB();
  const user = await User.findById(session.userId).select("name email role").lean();
  if (!user) return null;
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
});

// Every page and server action calls this; the proxy redirect alone is not a security boundary.
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    // A valid token for an account that no longer exists has to be cleared first.
    const hasToken = (await cookies()).has(SESSION_COOKIE);
    redirect(hasToken ? "/api/session/clear" : "/login");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/account");
  return user;
}

export async function startSession(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}
