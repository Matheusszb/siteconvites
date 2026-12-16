import { createHash } from "node:crypto";
import type { EventRow } from "./model";
import { slug as weddingSlug } from "@/app/c/valeria-e-thiago/details";
import catalog from "./catalog.json";

export const galleryStatuses: EventRow["status"][] = ["draft", "active"];

type Source = Pick<EventRow, "id" | "slug" | "kind" | "hosts">;

export function modelPath(id: string) {
  const key = createHash("sha256")
    .update("modelo/" + id)
    .digest("hex")
    .slice(0, 16);
  return "/modelos/" + key;
}

// Only names and the event category belong in a public sample. In particular,
// never spread a database row into a model or use the original sharing image.
export function toModel(row: Source) {
  const olive = row.slug === weddingSlug;
  const files = (catalog as Record<string, string[]>)[row.slug] || [];
  const media = (name: string) =>
    Array.isArray(files) && files.includes(name)
      ? "/convites/" + row.slug + "/" + name
      : undefined;
  const video = olive ? "/modelos/oliva/abertura.mp4" : media("modelo.mp4");
  const cover = olive
    ? "/convites/valeria-e-thiago/envelope-fechado.webp"
    : media("modelo.webp");
  return {
    path: modelPath(row.id),
    hosts: row.hosts,
    kind: row.kind,
    olive,
    cover,
    video,
  };
}

export type Model = ReturnType<typeof toModel>;

export function sampleInfo(now = new Date()) {
  // Keep the demo calendar and countdown in the future after the original event.
  const year = now.getUTCFullYear() + 2;
  return {
    starts_at: year + "-09-23T16:00:00-03:00",
    deadline: year + "-09-10T23:59:59-03:00",
    venue: "Parque Ibirapuera",
    address: "Av. Pedro Álvares Cabral • São Paulo, SP",
  };
}
