import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(req: NextRequest) {
  let response = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const db = createServerClient(url, key, {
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
    "/painel/:path*",
    "/admin/:path*",
    "/nova-senha",
    "/login",
    "/c/:path*",
    "/previa/:path*",
  ],
};
