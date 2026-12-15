import "server-only";
import { ready, service, identity } from "@/lib/db";
import { EventRow } from "@/lib/model";
import { pages } from "@/lib/registry";
import { notFound } from "next/navigation";
import { connection } from "next/server";
export async function invitation(slug: string, preview: boolean) {
  await connection();
  if (!ready || !pages.includes(slug)) notFound();
  if (preview && !(await identity())?.admin) notFound();
  let query = service()
    .from("events")
    .select(
      "id,title,hosts,kind,slug,starts_at,venue,address,deadline,per_group,status,accepting",
    )
    .eq("slug", slug);
  if (!preview) query = query.eq("status", "active");
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  return data as Omit<EventRow, "whatsapp" | "updated_at" | "capacity">;
}
