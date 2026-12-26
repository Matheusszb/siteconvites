import "@fontsource/great-vibes/latin-400.css";
import { identity, ready, service } from "@/lib/db";
import { notFound } from "next/navigation";
import { event } from "@/app/c/nina/details";
import Invitation from "@/app/c/nina/Invitation";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Nina Grohmann | Prévia dos 15 anos" },
  robots: { index: false, follow: false },
};

export default async function Preview() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  const { data, error } = ready
    ? await service()
        .from("events")
        .select("starts_at,venue,address,per_group")
        .eq("slug", event.slug)
        .maybeSingle()
    : { data: null, error: null };
  if (error) throw error;
  return <Invitation row={{ ...(data ?? event), id: "" }} preview />;
}
