import { createHash } from "node:crypto";
import type { EventRow } from "./model";
import { slug as weddingSlug } from "@/app/c/valeria-e-thiago/details";
import catalog from "./catalog.json";
import { beachSlug } from "./beach";
import { slug as romanticSlug } from "@/app/c/ana-laura-e-joao-victor/details";
import { event as goldEvent } from "@/convites/aniversariomoises/config";
import { presentation } from "@/app/c/aniversariomoises/presentation";
import { slug as melindaSlug, VIDEO_SRC } from "@/app/c/melinda/details";
import { event as royalEvent } from "@/app/c/yasmin/details";
import { wedding as burgundyWedding } from "@/app/c/gleidson-e-irene/details";
import { wedding as ivoryWedding } from "@/app/c/lucilia-e-pedro-henrique/details";
import { event as enchantedEvent } from "@/app/c/ana-carolina/details";

import {
  art,
  clips,
  template,
  type Celebration,
} from "@/app/c/eremilson-e-carlos/presentation";

type Source = Pick<EventRow, "id" | "slug" | "kind" | "hosts">;

export function modelPath(id: string) {
  const key = createHash("sha256")
    .update("modelo/" + id)
    .digest("hex")
    .slice(0, 16);
  return "/modelos/" + key;
}

const beachHosts = [
  { name: "Elisa Monteiro", age: 35 },
  { name: "Caio Martins", age: 40 },
] as const;

export function modelHosts(row: Pick<Source, "slug" | "hosts">) {
  return row.slug === beachSlug
    ? beachHosts.map((h) => h.name.split(" ")[0]).join(" & ")
    : row.hosts;
}

// The gallery, metadata and share links use the same fictional names.
export function toModel(row: Source) {
  if (row.slug === beachSlug)
    return {
      path: modelPath(row.id),
      hosts: modelHosts(row),
      kind: "Aniversário",
      olive: false,
      beach: true,
      design: "beach" as const,
      cover: art("modelo"),
      video: template + clips[0] + ".mp4",
      shareRevision: undefined as string | undefined,
    };
  const olive = row.slug === weddingSlug;
  const romantic = row.slug === romanticSlug;
  const gold = row.slug === goldEvent.slug;
  const melinda = row.slug === melindaSlug;
  const royal = row.slug === royalEvent.slug;
  const burgundy = row.slug === burgundyWedding.slug;
  const ivory = row.slug === ivoryWedding.slug;
  const enchanted = row.slug === enchantedEvent.slug;
  const files = (catalog as Record<string, string[]>)[row.slug] || [];
  const media = (name: string) =>
    Array.isArray(files) && files.includes(name)
      ? "/convites/" + row.slug + "/" + name
      : undefined;
  const video = burgundy
    ? burgundyWedding.opening.video
    : ivory
      ? ivoryWedding.opening.video
      : olive
        ? "/modelos/oliva/abertura.mp4"
        : melinda
          ? VIDEO_SRC
          : romantic || gold || royal
            ? media("abertura.mp4")
            : media("modelo.mp4");
  const cover = olive
    ? "/convites/valeria-e-thiago/envelope-fechado.webp"
    : gold
      ? media("portas-fechadas.webp")
      : ivory
        ? ivoryWedding.share.thumbnail
        : media("modelo.webp");
  return {
    path: modelPath(row.id),
    hosts: row.hosts,
    kind: row.kind,
    olive,
    beach: false,
    design: enchanted
      ? ("enchanted" as const)
      : olive
        ? ("olive" as const)
        : romantic
          ? ("romantic" as const)
          : gold
            ? ("gold" as const)
            : melinda
              ? ("melinda" as const)
              : burgundy
                ? ("burgundy" as const)
                : ivory
                  ? ("ivory" as const)
                  : royal
                    ? ("royal" as const)
                    : ("generic" as const),
    cover,
    video,
    shareRevision: ivory ? ivoryWedding.share.revision : undefined,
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

// Sample data is built without reading the real event or its organizer contacts.
export function romanticSample(now = new Date()) {
  const info = sampleInfo(now);
  return { ...info, reception: { venue: info.venue, address: info.address } };
}
export function goldSample(now = new Date()) {
  const info = sampleInfo(now);
  return {
    ...presentation(info),
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(info.venue + ", " + info.address),
  };
}

// Deliberately accepts no event row. The map points to a public beach.
export function beachSample(now = new Date()): Celebration {
  const district = "Praia do Forte";
  const city = "Mata de São João, Bahia";
  const place = district + ", " + city;
  return {
    ...sampleInfo(now),
    id: "",
    slug: "modelo-brindes",
    sample: true,
    hosts: beachHosts,
    district,
    city,
    state: "Mata de São João, BA",
    venue: "Casa de praia",
    address: "Alameda das Marés, 120, " + place,
    location: {
      coordinates: place,
      apple: "https://maps.apple.com/?q=" + encodeURIComponent(place),
    },
    per_group: 5,
    accepting: false,
    portraits: ["elisa", "caio", "encontro"].map(art),
    films: clips.map((name) => ({
      src: template + name + ".mp4",
      poster: art(name),
    })),
    scenery: [art("praia"), art("piscina")],
    gallery: [art("praia"), art("piscina")],
    music: template + "mar.mp3",
  };
}
