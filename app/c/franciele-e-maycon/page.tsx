import "@fontsource/great-vibes/latin-400.css";
import "@fontsource-variable/montserrat";
import type { Metadata } from "next";
import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { ready } from "@/lib/db";
import catalog from "@/lib/catalog.json";
import { couple, dateLabel, slug, music, venue, caption } from "./details.json";
import Invitation from "./Invitation";

const origin = ["localhost", "127.0.0.1", "[::1]"].includes(
  new URL(site).hostname,
)
  ? "https://mtsconvites.vercel.app"
  : site;
const url = `${origin}/c/${slug}`;
const title = `${couple} | Nosso casamento`;
const description = `${dateLabel} · ${venue}. ${caption} Celebre conosco o nosso casamento!`;
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: `${origin}/convites/${slug}/compartilhamento.jpg`,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: title,
      },
    ],
  },
};

export default async function Page() {
  const event =
    !ready && process.env.NODE_ENV === "development"
      ? null
      : await invitation(slug, false);
  return (
    <Invitation
      music={catalog[slug as keyof typeof catalog].includes(music)}
      rsvp={
        event
          ? { id: event.id, limit: event.per_group, closed: !accepting(event) }
          : null
      }
    />
  );
}
