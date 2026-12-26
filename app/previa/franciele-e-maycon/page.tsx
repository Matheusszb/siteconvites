import { notFound } from "next/navigation";
import { identity } from "@/lib/db";
import catalog from "@/lib/catalog.json";
import { music, slug } from "@/app/c/franciele-e-maycon/details.json";
import Invitation from "@/app/c/franciele-e-maycon/Invitation";
export { metadata } from "@/app/c/franciele-e-maycon/page";

export default async function Preview() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  return (
    <Invitation
      music={catalog[slug as keyof typeof catalog].includes(music)}
      rsvp={null}
    />
  );
}
