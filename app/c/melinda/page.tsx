import type { Metadata, Viewport } from "next";
import "@fontsource/great-vibes/latin-400.css";
import { invitation } from "@/app/invitation/public";
import { site } from "@/lib/model";
import Birthday from "./Birthday";
import Content from "./Content";
import { folder, slug } from "./details";
import { videoSource } from "./media";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8cbd6",
};
export const metadata: Metadata = {
  title: { absolute: "Melinda · 4 anos | MTS Arts" },
  description:
    "Você é meu convidado especial! Venha celebrar os 4 anos da Melinda em 11 de janeiro de 2027, às 19h, no Dream Magic, Rua 456, 201.",
  alternates: { canonical: `${site}/c/${slug}` },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Melinda · 4 anos",
    description:
      "Espero você na minha festinha! 11 de janeiro de 2027 • 19h. Dream Magic — Rua 456, 201.",
    url: `${site}/c/${slug}`,
    type: "website",
    locale: "pt_BR",
    images: [
      {
        url: `${folder}web/fundo.webp`,
        width: 941,
        height: 1672,
        alt: "Salão rosa da festa de 4 anos da Melinda",
      },
    ],
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  // Preserva publicação, expiração e controle de prévia dos outros convites.
  await invitation(slug, (await searchParams).preview === "1");
  return (
    <Birthday source={videoSource()}>
      <Content />
    </Birthday>
  );
}
