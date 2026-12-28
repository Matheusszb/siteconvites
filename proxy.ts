import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { canonicalModelPath } from "./lib/model-links";
export async function proxy(req: NextRequest) {
  if (
    req.nextUrl.pathname === "/modelos" ||
    req.nextUrl.pathname.startsWith("/modelos/")
  ) {
    const path = canonicalModelPath(req.nextUrl.pathname);
    if (path) {
      const target = req.nextUrl.clone();
      target.pathname = path;
      return NextResponse.redirect(target);
    }
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  let response = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  // Public invitations need no session refresh, even with stale panel cookies.
  const publicInvite =
    req.nextUrl.pathname.startsWith("/c/") &&
    req.nextUrl.pathname.split("/").filter(Boolean).length === 2 &&
    req.nextUrl.searchParams.get("preview") !== "1";
  if (url && key && !publicInvite) {
    const db = createServerClient(url, key, {
      cookieOptions: {
        httpOnly: true,
        ...(process.env.VERCEL === "1" ? { secure: true } : {}),
      },
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(list, headers) {
          for (const c of list) req.cookies.set(c.name, c.value);
          response = NextResponse.next({ request: req });
          for (const [k, v] of Object.entries(headers))
            response.headers.set(k, v);
          for (const c of list)
            response.cookies.set(c.name, c.value, c.options);
        },
      },
    });
    await db.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: [
    "/modelos/:path*",
    "/painel/:path*",
    "/admin/:path*",
    "/nova-senha",
    "/login",
    "/c/:path*",
    "/previa/:path*",
  ],
};
