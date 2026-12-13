import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { safeNextPath } from "@/lib/paths";

// Open to everyone: the app stores link to them.
const PUBLIC_PAGES = new Set(["/privacy", "/support", "/delete-account"]);

// Sends signed-out visitors to the login page. Pages and actions check the
// session again on the server, so this is only the friendly redirect.
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (PUBLIC_PAGES.has(pathname)) return NextResponse.next();
  if (pathname === "/login" || pathname === "/signup") {
    if (!session) return NextResponse.next();
    return NextResponse.redirect(new URL(safeNextPath(req.nextUrl.searchParams.get("next")), req.url));
  }
  if (!session) {
    const url = new URL("/login", req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|manifest.webmanifest|icon|apple-icon|pwa-icon|favicon.ico).*)"],
};
