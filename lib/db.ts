import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import type { EventRow, Profile, Submission, Guest } from "./model";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
export const ready = !!(url && key && process.env.SUPABASE_SECRET_KEY);
export function service() {
  return createClient(url, process.env.SUPABASE_SECRET_KEY!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
export async function session(pending?: Array<() => void>) {
  const jar = await cookies();
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      ...(process.env.VERCEL === "1" ? { secure: true } : {}),
    },
    global: pending
      ? {
          fetch: (input, init) =>
            fetch(input, {
              ...init,
              cache: "no-store",
              signal: AbortSignal.timeout(10000),
            }),
        }
      : {},
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        const save = () => {
          for (const { name, value, options } of list)
            jar.set(name, value, options);
        };
        // Publish a new login only after checking the active profile and role.
        if (pending) {
          pending.push(save);
          return;
        }
        try {
          save();
        } catch {
          /* Server Components use proxy for refresh. */
        }
      },
    },
  });
}
export async function readIdentity(db: Awaited<ReturnType<typeof session>>) {
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (
    error &&
    error.name !== "AuthSessionMissingError" &&
    ![400, 401, 403].includes(error.status ?? 0)
  )
    throw new Error("identity_unavailable");
  if (!user) return null;
  const { data: p, error: profileError } = await db
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .eq("active", true)
    .maybeSingle();
  if (profileError) throw new Error("profile_unavailable");
  if (!p) return null;
  const { data, error: roleError } = await db
    .from("platform_roles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError) throw new Error("role_unavailable");
  return { db, user, p: p as Profile, admin: !!data };
}
export const identity = cache(async () => {
  if (!ready) return null;
  return readIdentity(await session());
});
export async function access(admin = false) {
  const ctx = await identity();
  if (!ctx) redirect("/login");
  if (admin && !ctx.admin) redirect("/painel");
  return ctx;
}
export async function eventById(id: string) {
  const ctx = await access();
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await ctx.db
    .from("events")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  return { ...ctx, event: data as EventRow };
}
type Tables = {
  events: EventRow;
  profiles: Profile;
  event_members: { event_id: string; user_id: string };
  platform_roles: { user_id: string };
  rsvp_submissions: Submission;
  guests: Guest;
};
export async function rows<T extends keyof Tables>(
  table: T,
  event?: string,
): Promise<Tables[T][]> {
  const { db } = await access();
  const out = [];
  for (let offset = 0; ;) {
    let q = db.from(table).select("*");
    if (event) q = q.eq("event_id", event);
    if (table === "event_members") q = q.order("event_id").order("user_id");
    else if (table === "platform_roles") q = q.order("user_id");
    else q = q.order("id");
    const { data, error } = await q.range(offset, offset + 499);
    if (error) throw error;
    out.push(...data);
    if (data.length < 500) break;
    offset += 500;
  }
  return out as Tables[T][];
}
export async function clients() {
  await access(true);
  const [all, roles] = await Promise.all([
    rows("profiles"),
    rows("platform_roles"),
  ]);
  return all
    .filter((p) => !roles.some((r) => r.user_id === p.id))
    .sort((a, b) => a.name.localeCompare(b.name));
}
