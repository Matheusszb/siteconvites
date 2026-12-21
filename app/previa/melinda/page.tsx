import "@fontsource/great-vibes/latin-400.css";
import { redirect } from "next/navigation";
import { identity } from "@/lib/db";
import Birthday from "@/app/c/melinda/Birthday";
import Content from "@/app/c/melinda/Content";
import { videoSource } from "@/app/c/melinda/media";
import {
  confirmationUrl,
  slug,
  WHATSAPP_RESPONSAVEL,
} from "@/app/c/melinda/details";

export { viewport } from "@/app/c/melinda/page";
export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Melinda · Prévia do convite" },
  robots: { index: false, follow: false },
};

export default async function Preview() {
  if (
    process.env.NODE_ENV !== "development" &&
    process.env.VERCEL_ENV !== "preview" &&
    !(await identity())?.admin
  )
    redirect(`/c/${slug}`);
  const source = videoSource();
  const notes =
    !source || !confirmationUrl(WHATSAPP_RESPONSAVEL) ? (
      <aside
        style={{
          padding: "18px 24px",
          background: "#fff3f6",
          color: "#761338",
          textAlign: "center",
          fontSize: 14,
        }}
        aria-label="Pendências para desenvolvimento"
      >
        <strong>Prévia — antes de publicar:</strong>
        {!source ? <p>Informe o vídeo completo em VIDEO_SRC.</p> : null}
        {!confirmationUrl(WHATSAPP_RESPONSAVEL) ? (
          <p>
            Informe o telefone autorizado desta festa em WHATSAPP_RESPONSAVEL,
            no arquivo app/c/melinda/details.ts.
          </p>
        ) : null}
      </aside>
    ) : undefined;
  return (
    <Birthday source={source} previewNotes={notes}>
      <Content />
    </Birthday>
  );
}
