import "server-only";
import { existsSync } from "node:fs";
// Nunca buscar uma gravação externa; somente a faixa autorizada deste convite.
export function music() {
  for (const ext of ["mp3", "m4a", "ogg"]) {
    const path = `/convites/ana-carolina/musica.${ext}`;
    if (existsSync("public" + path)) return path + "?v=20261226";
  }
  return null;
}

export function opening() {
  return existsSync("public/convites/ana-carolina/abertura.mp4")
    ? "/convites/ana-carolina/abertura.mp4?v=20261224"
    : null;
}
