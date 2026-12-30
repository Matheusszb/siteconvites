import { slug as felipeSlug, wedding as felipe } from "@/app/c/felipe-e-mirella/details";
import type { EventRow } from "./model";
import { event as moises } from "@/convites/aniversariomoises/config";
import { slug as wedding, proof } from "@/app/c/valeria-e-thiago/details";
import {
  slug as ceremony,
  couple,
  proof as ceremonyProof,
} from "@/app/c/ana-laura-e-joao-victor/details";
import { beachSlug } from "./beach";
import catalog from "./catalog.json";
import franciele from "@/app/c/franciele-e-maycon/details.json";
import { slug as melinda } from "@/app/c/melinda/details";
import { event as yasmin } from "@/app/c/yasmin/details";
import { wedding as gleidson } from "@/app/c/gleidson-e-irene/details";
import { wedding as lucilia } from "@/app/c/lucilia-e-pedro-henrique/details";
import { event as anaCarolina } from "@/app/c/ana-carolina/details";
import { event as nina } from "@/app/c/nina/details";

export type InvitationDesign = {
  slug: string;
  title: string;
  cover?: string;
  startsAt?: string;
  dateLabel?: string;
};
export const invitationDesigns: InvitationDesign[] = [
  {
    slug: felipeSlug,
    title: felipe.couple,
    dateLabel: felipe.day + " \u00b7 " + felipe.time,
    cover: `/convites/${felipeSlug}/modelo.webp`,
  },
  {
    slug: "iara-e-john",
    title: "Iara & John",
    startsAt: "2027-05-01T20:30:00-03:00",
  },
  { slug: nina.slug, title: nina.title, startsAt: nina.starts_at },
  {
    slug: franciele.slug,
    title: franciele.couple,
    dateLabel: franciele.dateLabel,
  },
  {
    slug: anaCarolina.slug,
    title: `${anaCarolina.name} · 15 anos`,
    startsAt: anaCarolina.starts_at,
  },
  {
    slug: lucilia.slug,
    title: lucilia.couple,
    startsAt: lucilia.startsAt,
    cover: lucilia.share.image,
  },
  {
    slug: gleidson.slug,
    title: gleidson.couple,
    startsAt: gleidson.startsAt,
  },
  {
    slug: yasmin.slug,
    title: `${yasmin.name} · 15 anos`,
    startsAt: yasmin.starts_at,
  },
  {
    slug: moises.slug,
    title: `${moises.name} · ${moises.age} anos`,
    dateLabel: moises.dateLabel,
  },
  { slug: ceremony, title: couple, startsAt: ceremonyProof.starts_at },
  { slug: wedding, title: "Valéria & Thiago", startsAt: proof.starts_at },
  { slug: beachSlug, title: "Três Brindes à Beira-Mar" },
  {
    slug: melinda,
    title: "Melinda · 4 anos",
    startsAt: "2027-01-11T19:00:00-03:00",
  },
].map((design: InvitationDesign) => ({
  ...design,
  cover: design.cover ?? `/convites/${design.slug}/compartilhamento.jpg`,
}));

// Merge artwork and saved records by slug so a saved invitation never gets a second card.
export function invitationEntries(
  events: EventRow[],
  designs = invitationDesigns,
) {
  const saved = new Map(events.map((event) => [event.slug, event]));
  const known = new Map(designs.map((design) => [design.slug, design]));
  for (const event of saved.values()) {
    if (known.has(event.slug)) continue;
    const files = (catalog as Record<string, string[]>)[event.slug] || [];
    known.set(event.slug, {
      slug: event.slug,
      title: event.title,
      cover: files.includes("modelo.webp")
        ? `/convites/${event.slug}/modelo.webp`
        : undefined,
    });
  }
  return Array.from(known.values(), (design) => ({
    design,
    event: saved.get(design.slug),
  }));
}
