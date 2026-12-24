import "@fontsource/great-vibes/latin-400.css";
import { identity, ready, service } from "@/lib/db";
import { notFound } from "next/navigation";
import { event, presentation } from "@/app/c/ana-carolina/details";
import { music, opening } from "@/app/c/ana-carolina/media";
import Experience from "@/app/c/ana-carolina/Experience";
import Content from "@/app/c/ana-carolina/Content";
export { viewport } from "@/app/c/ana-carolina/page";
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Ana Carolina · Prévia dos 15 anos" },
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
  return (
    <Experience music={music()} opening={opening()}>
      <Content
        info={presentation(data ?? undefined)}
        limit={data?.per_group ?? event.groupLimit}
        preview
      />
    </Experience>
  );
}
