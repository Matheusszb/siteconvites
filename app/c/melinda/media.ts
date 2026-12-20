import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { VIDEO_SRC, WHATSAPP_RESPONSAVEL, confirmationUrl } from "./details";

export function videoSource(): string | null {
  const source = VIDEO_SRC.trim();
  // Mídia local, servida pelo mesmo padrão public/convites dos outros eventos.
  const available =
    /^\/(?!\/)/.test(source) &&
    !source.split("/").includes("..") &&
    existsSync(join(process.cwd(), "public", source));
  if (!available)
    console.warn(
      "[Melinda] Vídeo completo ausente. Confira VIDEO_SRC em app/c/melinda/details.ts. O convite será exibido diretamente.",
    );
  if (!confirmationUrl(WHATSAPP_RESPONSAVEL))
    console.warn(
      "[Melinda] Publicação pendente: informe WHATSAPP_RESPONSAVEL em app/c/melinda/details.ts com o telefone autorizado desta festa.",
    );
  return available ? source : null;
}
