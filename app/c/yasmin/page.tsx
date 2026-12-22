import "@fontsource/great-vibes/latin-400.css";
import { invitation } from "@/app/invitation/public";
import { accepting, site } from "@/lib/model";
import { event, presentation } from "./details";
import { media } from "./media";
import Invitation from "./Invitation";
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#00351D",
};
export const metadata = {
  title: { absolute: "Yasmym · 15 anos | MTS Arts" },
  description:
    "Um sonho, uma história, um momento inesquecível. Celebre os 15 anos da Yasmym em 20 de fevereiro de 2027, às 19h, na Fazenda São Raimundo.",
  alternates: { canonical: `${site}/c/${event.slug}` },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Yasmym · 15 anos",
    description: "Minha história será ainda mais especial com você nela.",
    url: `/c/${event.slug}`,
    locale: "pt_BR",
    images: [
      {
        url: `/convites/${event.slug}/compartilhamento.jpg`,
        width: 1200,
        height: 630,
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
  const e = await invitation(event.slug, preview);
  return (
    <Invitation
      id={e.id}
      preview={preview}
      closed={!accepting(e)}
      limit={e.per_group}
      info={presentation(e)}
      media={media()}
    />
  );
}
