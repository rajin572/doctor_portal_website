import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/lib/authCookie";

/* Route guard (Next 16 proxy, formerly middleware). Decodes the httpOnly token without verifying the
   signature (the secret stays on the API) and checks presence, expiry and role. The API's
   auth('admin') is the real security boundary; this keeps signed-out users off portal pages. */

const readPayload = (token?: string): { role?: string; exp?: number } | null => {
  if (!token) return null;
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const payload = readPayload(token);
  const valid = !!payload && payload.role === "admin" && typeof payload.exp === "number" && payload.exp * 1000 > Date.now();

  if (pathname === "/login") {
    if (searchParams.get("expired") === "1") {
      const res = NextResponse.next();
      if (token) res.cookies.delete(AUTH_COOKIE);
      return res;
    }
    if (valid) return NextResponse.redirect(new URL("/dashboard", request.url));
    return NextResponse.next();
  }

  if (!valid) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    if (token) url.searchParams.set("expired", "1");
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete(AUTH_COOKIE);
    return res;
  }
  return NextResponse.next();
}

export const config = {
  // Public files stay outside the guard: assets, icons, robots.txt, llms.txt, sitemap.xml, the manifest and share images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|opengraph-image|twitter-image|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml|webmanifest)$).*)"],
};
