import "@fontsource/great-vibes/latin-400.css";
import { site } from "@/lib/model";
import { local } from "./store";

import { invitation } from "@/app/invitation/public";
import { media, path, slug } from "./details";
import Invitation from "./Invitation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Iara & John | 01 de maio de 2027" },
  description:
    "Celebre conosco nosso casamento em Carmópolis de Minas, sábado, às 20h30.",
  alternates: { canonical: site + path },
  openGraph: {
    title: "Iara & John",
    description: "01 de maio de 2027 • Carmópolis de Minas",
    images: [media + "compartilhamento.jpg"],
  },
};
export default async function Page() {
  const event = local ? null : await invitation(slug, false);
  return (
    <Invitation
      settings={{
        id: event?.id || "",
        limit: event?.per_group || 200,
        open: event
          ? event.accepting && Date.parse(event.deadline) >= Date.now()
          : true,
      }}
    />
  );
}
