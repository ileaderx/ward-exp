import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

// Pages can't delete cookies while rendering, so a session whose account was
// deleted is sent here. Without this the proxy (which only checks the token)
// and the page (which checks the account) would bounce between /login and /dashboard.
export function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/login", req.url));
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
