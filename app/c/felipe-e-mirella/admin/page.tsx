import { access } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { slug } from "../details";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const { db } = await access();
  const { data, error } = await db
    .from("events")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  redirect("/painel/eventos/" + data.id + "/convidados");
}
