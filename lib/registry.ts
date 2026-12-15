import "server-only";
import { accepting, expired, type EventRow } from "./model";
import catalog from "./catalog.json";
import { slug as weddingSlug } from "@/app/c/valeria-e-thiago/details";
export const pages = Object.keys(catalog);
// This wedding is available for private review while its final film is pending.
export const reviewOnly = (slug: string) =>
  slug === weddingSlug && !catalog[weddingSlug].includes("abertura.mp4");
export const published = (e: EventRow) =>
  pages.includes(e.slug) &&
  !reviewOnly(e.slug) &&
  e.status === "active" &&
  !expired(e);
export const available = (e: EventRow) => published(e) && accepting(e);
