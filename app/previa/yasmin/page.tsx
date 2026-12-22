import "@fontsource/great-vibes/latin-400.css";
import { identity, ready, service } from "@/lib/db";
import { notFound } from "next/navigation";
import { event, presentation } from "@/app/c/yasmin/details";
import { media } from "@/app/c/yasmin/media";
import Invitation from "@/app/c/yasmin/Invitation";
export { viewport } from "@/app/c/yasmin/page";
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Yasmym · Prévia dos 15 anos" },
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
        .select("starts_at,deadline,venue,address,per_group")
        .eq("slug", event.slug)
        .maybeSingle()
    : { data: null, error: null };
  if (error) throw error;
  return (
    <Invitation
      preview
      limit={data?.per_group ?? event.groupLimit}
      info={presentation(data ?? undefined)}
      media={media()}
    />
  );
}
