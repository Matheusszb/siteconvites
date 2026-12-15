import { identity } from "@/lib/db";
import { notFound } from "next/navigation";
import Wedding from "@/app/c/valeria-e-thiago/Wedding";
import { proof, viewFor } from "@/app/c/valeria-e-thiago/details";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8f4e9",
};
export const metadata = {
  title: { absolute: "Valéria & Thiago | Prévia do convite" },
  robots: { index: false, follow: false },
};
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
  const { modo } = await searchParams;
  return (
    <Wedding
      preview
      e={proof}
      view={modo === "compartilhamento" ? "share" : viewFor(modo)}
    />
  );
}
