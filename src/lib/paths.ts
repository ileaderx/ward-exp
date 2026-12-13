// Where to go after signing in. Only paths on this site: "//evil.com" and
// "/\evil.com" both resolve to another host in browsers.
export function safeNextPath(value: unknown, fallback = "/dashboard") {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  try {
    const url = new URL(value, "http://app.local");
    if (url.origin !== "http://app.local") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
