import "@fontsource/great-vibes/latin-400.css";
import type { Metadata } from "next";
import { invitation } from "@/app/invitation/public";
import { site } from "@/lib/model";
import { asset, wedding } from "./details";
import Invitation from "./Invitation";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14283F",
};
export const metadata: Metadata = {
  title: { absolute: `${wedding.couple} | Nosso casamento` },
  description: `Vamos nos casar! ${wedding.dateLabel}, sábado, às ${wedding.time}. Celebre conosco o início do nosso para sempre.`,
  alternates: { canonical: `${site}/c/${wedding.slug}` },
  robots: { index: false, follow: false },
  icons: { icon: asset("favicon.png"), apple: asset("favicon.png") },
  openGraph: {
    title: `${wedding.couple} | Nosso casamento`,
    description: `${wedding.dateLabel} · Sábado, às ${wedding.time}. Esperamos por você!`,
    url: `${site}/c/${wedding.slug}`,
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: wedding.share.image,
        width: 1200,
        height: 630,
        alt: wedding.couple,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${wedding.couple} | Nosso casamento`,
    description: `${wedding.dateLabel} · Sábado, às ${wedding.time}.`,
    images: [wedding.share.image],
  },
};
export default async function Page() {
  return <Invitation data={await invitation(wedding.slug, false)} />;
}
