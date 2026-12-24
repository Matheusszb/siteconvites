import "@fontsource/great-vibes/latin-400.css";
import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { event, presentation } from "./details";
import { music, opening } from "./media";
import Experience from "./Experience";
import Content from "./Content";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#a76c70",
};
export const metadata = {
  title: { absolute: "Ana Carolina · 15 anos | MTS Arts" },
  description:
    "Uma noite de encanto, sonhos e magia. Celebre os 15 anos da Ana Carolina em 24 de abril de 2027, às 21h, em Bangu, Rio de Janeiro.",
  alternates: { canonical: `${site}/c/${event.slug}` },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Ana Carolina · 15 anos",
    description: "Minha história será ainda mais especial com você nela.",
    url: `/c/${event.slug}`,
    locale: "pt_BR",
    images: [
      {
        url: `/convites/${event.slug}/compartilhamento.jpg`,
        width: 1200,
        height: 630,
        alt: "Ana Carolina · 15 anos",
      },
    ],
  },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = (await searchParams).preview === "1";
  const row = await invitation(event.slug, preview);
  return (
    <Experience music={music()} opening={opening()}>
      <Content
        info={presentation(row)}
        id={row.id}
        limit={row.per_group}
        closed={!accepting(row)}
        preview={preview}
      />
    </Experience>
  );
}
