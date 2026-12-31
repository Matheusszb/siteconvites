import "server-only";
import { eventById } from "@/lib/db";
import { notFound } from "next/navigation";
import { slug } from "@/app/c/felipe-e-mirella/details";
import { listing } from "@/app/c/felipe-e-mirella/catalog";

export async function catalogForManager(id: string) {
  const { db, user, event } = await eventById(id);
  if (event.slug !== slug) notFound();
  const { data, error } = await db
    .from("fm_gift_lists")
    .select("revision,items")
    .eq("event_id", event.id)
    .maybeSingle();
  if (error) throw new Error("gift_list_unavailable");
  if (!data) notFound();
  return { db, user, event, list: listing.parse(data) };
}
