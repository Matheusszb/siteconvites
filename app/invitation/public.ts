import "server-only";
import { ready, service, identity } from "@/lib/db";
import { EventRow } from "@/lib/model";
import { pages, published } from "@/lib/registry";
import { notFound } from "next/navigation";
import { connection } from "next/server";
export async function invitation(slug: string, preview: boolean) {
  await connection();
  if (!ready || !pages.includes(slug)) notFound();
  if (preview && !(await identity())?.admin) notFound();
  let query = service().from("events").select("*").eq("slug", slug);
  if (!preview) query = query.eq("status", "active");
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data || (!preview && !published(data as EventRow))) notFound();
  // Allow older databases without expires_at. Only pass public fields to the UI.
  const {
    id,
    title,
    hosts,
    kind,
    starts_at,
    venue,
    address,
    deadline,
    per_group,
    status,
    accepting,
    expires_at,
  } = data as EventRow;
  return {
    id,
    slug,
    title,
    hosts,
    kind,
    starts_at,
    venue,
    address,
    deadline,
    per_group,
    status,
    accepting,
    expires_at,
  };
}
