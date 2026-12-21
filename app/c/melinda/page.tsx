import type { Metadata, Viewport } from "next";
import "@fontsource/great-vibes/latin-400.css";
import { invitation } from "@/app/invitation/public";
import { identity } from "@/lib/db";
import { redirect } from "next/navigation";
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
        url: `${folder}compartilhamento.jpg`,
        width: 1200,
        height: 630,
        alt: "Melinda com vestido rosa · 4 anos",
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
  // Um link administrativo compartilhado fora do painel deve abrir a versão
  // pública, cuja consulta continua exigindo status ativo e prazo válido.
  if (preview && !(await identity())?.admin) redirect(`/c/${slug}`);
  await invitation(slug, preview);
  return (
    <Birthday source={videoSource()}>
      <Content />
    </Birthday>
  );
}
