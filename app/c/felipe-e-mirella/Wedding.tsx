import "@fontsource/great-vibes/latin-400.css";
import catalog from "@/lib/catalog.json";
import { notFound } from "next/navigation";
import { ready } from "@/lib/db";
import { accepting, site } from "@/lib/model";
import { invitation } from "@/app/invitation/public";
import { folder, slug, wedding, startsAt } from "./details";
import Invitation from "./Invitation";
import { publicGifts } from "./gift-data";

const title = wedding.couple + " | Nosso casamento";
export const metadata = {
  title: { absolute: title },
  description:
    wedding.day +
    " às " +
    wedding.time +
    " · " +
    wedding.venue +
    ". " +
    wedding.quote,
  alternates: { canonical: site + "/c/" + slug },
  openGraph: { title, images: ["/convites/" + slug + "/compartilhamento.jpg"] },
};

export async function renderWedding(privatePreview = false, preview = false) {
  if (!privatePreview && !ready && process.env.NODE_ENV !== "development")
    notFound();
  const event =
    privatePreview || !ready ? null : await invitation(slug, preview);
  if (event && !preview && Date.parse(event.starts_at) !== Date.parse(startsAt))
    notFound();
  const receiver = process.env.FM_PIX_RECEIVER?.trim() ?? "";
  const bank = process.env.FM_PIX_BANK?.trim();
  const key = process.env.FM_PIX_KEY?.trim();
  const music = catalog[slug]?.includes(wedding.music)
    ? "/convites/" + slug + "/" + wedding.music
    : null;
  return (
    <Invitation
      initialList={await publicGifts(event?.id)}
      music={music}
      venuePhoto={folder + wedding.venuePhoto}
      pix={key ? { key, receiver, bank } : null}
      rsvp={{
        id: event?.id ?? "",
        limit: event?.per_group ?? 20,
        preview: preview || !event,
        closed: !!event && !preview && !accepting(event),
      }}
    />
  );
}
