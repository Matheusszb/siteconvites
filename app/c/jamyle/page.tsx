import { ready } from "@/lib/db";
import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { notFound } from "next/navigation";
import { invitationSharePath } from "@/lib/invitation-share";
import QRCode from "qrcode";
import { asset, slug, base } from "./settings";
import { readSettings, publicMedia } from "./data";
import { payload } from "./pix";
import Party from "./Party";

const shareTitle = "Jamyle • 15 anos | Uma noite em Las Vegas";
const shareDescription =
  "Uma noite inesquecível está chegando. Quero celebrar meus 15 anos com você!";
const cover = site + "/convites/" + slug + "/capa-las-vegas.jpg?v=letreiro-15";

export const metadata = {
  title: { absolute: shareTitle },
  description: shareDescription,
  alternates: { canonical: site + "/c/" + slug },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: site + invitationSharePath(slug),
    type: "website",
    locale: "pt_BR",
    images: [
      {
        url: cover,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Letreiro dourado de Las Vegas com o nome Jamyle e 15 anos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [cover],
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = (await searchParams).preview === "1";
  if (!ready && process.env.NODE_ENV === "production") notFound();
  const e = ready ? await invitation(slug, preview) : null;
  const config = e
    ? publicMedia(await readSettings(e.id))
    : { ...base, gallery: base.gallery.map(asset) };
  const qr =
    config.pix?.receiver && config.pix.city
      ? await QRCode.toDataURL(payload(config.pix), { width: 360, margin: 4 })
      : null;
  return (
    <Party
      settings={config}
      qr={qr}
      event={{
        id: e?.id || "",
        at: e?.starts_at || "2027-02-13T19:30:00-03:00",
        venue: e?.venue || "Salão Casarão de Festas do Alcântara",
        address:
          e?.address ||
          "Rua César Lates, 28 – Laranjal, São Gonçalo – RJ, CEP 24720-440",
        limit: e?.per_group || 20,
        closed: e ? !accepting(e) : false,
        preview: preview || !e,
      }}
    />
  );
}
