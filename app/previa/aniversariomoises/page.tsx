import { identity, ready, service } from "@/lib/db";
import { notFound } from "next/navigation";
import Birthday from "@/app/c/aniversariomoises/Birthday";
import { event } from "@/convites/aniversariomoises/config";
import { presentation } from "@/app/c/aniversariomoises/presentation";
export { viewport } from "@/app/c/aniversariomoises/page";
// The administrator's session must be checked on each preview request.
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: `${event.name} · Prévia do convite` },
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
    <Birthday
      preview
      limit={data?.per_group ?? event.groupLimit}
      info={presentation(data ?? undefined)}
    />
  );
}
