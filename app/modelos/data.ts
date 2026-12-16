import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ready, service } from "@/lib/db";
import { galleryStatuses, toModel, type Model } from "@/lib/portfolio";

export const models = cache(async () => {
  await connection();
  if (!ready) return [];
  const db = service();
  const items: Model[] = [];
  const size = 250;
  for (let start = 0; ; start += size) {
    const { data, error } = await db
      .from("events")
      .select("id,slug,hosts,kind")
      .in("status", galleryStatuses)
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + size - 1);
    if (error) throw error;
    items.push(...data.map(toModel));
    if (data.length < size) break;
  }
  return items;
});

export async function model(key: string) {
  if (!/^[a-f0-9]{16}$/.test(key)) notFound();
  const item = (await models()).find((item) => item.path === "/modelos/" + key);
  if (!item) notFound();
  return item;
}
