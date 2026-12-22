import "@fontsource/great-vibes/latin-400.css";
import type { Metadata } from "next";
import { invitation } from "@/app/invitation/public";
import { site } from "@/lib/model";
import { wedding, asset } from "./details";
import Invitation from "./Invitation";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#30050d",
};
export const metadata: Metadata = {
  title: { absolute: `${wedding.couple} | Nosso casamento` },
  description: `${wedding.invitation} ${wedding.dateLabel}, em Teresina, Piauí.`,
  alternates: { canonical: `${site}/c/${wedding.slug}` },
  robots: { index: false, follow: false },
  openGraph: {
    title: `${wedding.couple} | Nosso casamento`,
    description: `${wedding.dateLabel} · Teresina–PI. Esperamos você para celebrar conosco!`,
    url: `${site}/c/${wedding.slug}`,
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: asset("compartilhamento.jpg"),
        width: 1200,
        height: 630,
        alt: `Convite de casamento de ${wedding.names.join(" e ")}`,
      },
    ],
  },
};

export default async function Page() {
  return <Invitation data={await invitation(wedding.slug, false)} />;
}
