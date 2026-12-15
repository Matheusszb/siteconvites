import { invitation } from "@/app/invitation/public";
import { site, date, zone } from "@/lib/model";
import { cache } from "react";
import { slug, folder, message, viewFor } from "./details";
import Wedding from "./Wedding";
import type { Metadata } from "next";
type Props = { searchParams: Promise<{ preview?: string; modo?: string }> };
const event = cache((preview: boolean) => invitation(slug, preview));
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8f4e9",
};
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const preview = (await searchParams).preview === "1";
  const e = await event(preview);
  const title = "Valéria & Thiago | Nosso Casamento";
  const description =
    message +
    " " +
    new Date(e.starts_at).toLocaleDateString("pt-BR", {
      dateStyle: "long",
      timeZone: zone,
    }) +
    ".";
  const url = site + "/c/" + slug;
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: preview
      ? undefined
      : {
          title,
          description,
          url,
          type: "website",
          locale: "pt_BR",
          images: [
            {
              url: site + folder + "compartilhamento.jpg",
              width: 1200,
              height: 630,
              alt: "Valéria & Thiago · " + date(e.starts_at),
            },
          ],
        },
  };
}
export default async function Page({ searchParams }: Props) {
  const { preview: flag, modo } = await searchParams,
    preview = flag === "1";
  return (
    <Wedding e={await event(preview)} preview={preview} view={viewFor(modo)} />
  );
}
