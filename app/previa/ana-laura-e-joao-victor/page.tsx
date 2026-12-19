import { notFound } from "next/navigation";
import { identity } from "@/lib/db";
import { couple, proof } from "@/app/c/ana-laura-e-joao-victor/details";
import Wedding from "@/app/c/ana-laura-e-joao-victor/Wedding";

export const metadata = {
  title: { absolute: couple + " | Prévia do convite" },
  robots: { index: false, follow: false },
};
export const viewport = { viewportFit: "cover", themeColor: "#F7F4EB" };

export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string }>;
}) {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    notFound();
  return (
    <Wedding details={proof} skip={(await searchParams).modo === "capa"} />
  );
}
