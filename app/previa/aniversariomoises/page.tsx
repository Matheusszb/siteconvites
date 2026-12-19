import { identity } from "@/lib/db";
import { notFound } from "next/navigation";
import Birthday from "@/app/c/aniversariomoises/Birthday";
import { event } from "@/convites/aniversariomoises/config";
export { viewport } from "@/app/c/aniversariomoises/page";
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
  return <Birthday preview limit={event.groupLimit} />;
}
