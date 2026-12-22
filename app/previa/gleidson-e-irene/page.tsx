import "@fontsource/great-vibes/latin-400.css";
import { notFound } from "next/navigation";
import { identity, ready, service } from "@/lib/db";
import Invitation from "@/app/c/gleidson-e-irene/Invitation";
import { previewData, wedding } from "@/app/c/gleidson-e-irene/details";
export { viewport } from "@/app/c/gleidson-e-irene/page";
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: `${wedding.couple} | Prévia do convite` },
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
        .select("id,starts_at,deadline,per_group,accepting,expires_at")
        .eq("slug", wedding.slug)
        .maybeSingle()
    : { data: null, error: null };
  if (error) throw error;
  return <Invitation preview data={data || previewData} />;
}
