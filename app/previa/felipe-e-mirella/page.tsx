import { identity } from "@/lib/db";
import { notFound } from "next/navigation";
import { renderWedding } from "@/app/c/felipe-e-mirella/Wedding";
export { metadata } from "@/app/c/felipe-e-mirella/Wedding";

export const dynamic = "force-dynamic";

export default async function Preview() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  return renderWedding(true);
}
