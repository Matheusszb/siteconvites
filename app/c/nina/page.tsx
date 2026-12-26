import "@fontsource/great-vibes/latin-400.css";
import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { event, media } from "./details";
import Invitation from "./Invitation";

export const viewport = { themeColor: "#164BB5", viewportFit: "cover" };
const description =
  "Você é nosso convidado para uma noite inesquecível! 27/02/2027 • 19h.";
const url = `${site}/c/${event.slug}`;
export const metadata = {
  title: { absolute: event.title },
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: false },
  openGraph: {
    title: event.title,
    description,
    url,
    locale: "pt_BR",
    images: [
      {
        url: `${site}${media}/compartilhamento.jpg?v=2`,
        width: 1200,
        height: 630,
        alt: "15 anos de Nina Grohmann em 27 de fevereiro de 2027, com flores pink e globos espelhados sobre o mar Egeu",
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
  return <Invitation row={row} preview={preview} closed={!accepting(row)} />;
}
