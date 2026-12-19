import { cache } from "react";
import type { Metadata } from "next";
import { invitation } from "@/app/invitation/public";
import { site } from "@/lib/model";
import { ceremonyDate, couple, folder, slug } from "./details";
import Wedding from "./Wedding";

type Props = { searchParams: Promise<{ preview?: string }> };
const event = cache((preview: boolean) => invitation(slug, preview));
export const viewport = { viewportFit: "cover", themeColor: "#F7F4EB" };

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const preview = (await searchParams).preview === "1";
  const { starts_at } = await event(preview);
  const { long, time } = ceremonyDate(starts_at);
  const title = couple + " | Nosso casamento";
  const description =
    "Convidamos você para celebrar conosco o sacramento do nosso matrimônio. " +
    long +
    ", às " +
    time +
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
              alt: couple,
            },
          ],
        },
  };
}
export default async function Page({ searchParams }: Props) {
  const details = await event((await searchParams).preview === "1");
  return <Wedding details={details} />;
}
