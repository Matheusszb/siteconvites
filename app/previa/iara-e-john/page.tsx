import "@fontsource/great-vibes/latin-400.css";
import { identity } from "@/lib/db";
import { notFound } from "next/navigation";
import Invitation from "@/app/c/iara-e-john/Invitation";
export const metadata = { title: "Iara & John | Prévia" };
export default async function Page() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  return (
    <Invitation settings={{ id: "", limit: 200, open: true, preview: true }} />
  );
}
