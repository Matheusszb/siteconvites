import { access } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { wedding } from "../details";
export const dynamic = "force-dynamic";

// The existing panel authorizes the couple through event_members and RLS.
export default async function WeddingAdmin() {
  const { db } = await access();
  const { data, error } = await db
    .from("events")
    .select("id")
    .eq("slug", wedding.slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  redirect(`/painel/eventos/${data.id}/convidados`);
}
