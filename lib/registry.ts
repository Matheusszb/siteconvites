import "server-only";
import { accepting, expired, type EventRow } from "./model";
import catalog from "./catalog.json";
import { slug as weddingSlug } from "@/app/c/valeria-e-thiago/details";
import {
  slug as melindaSlug,
  confirmationUrl,
  WHATSAPP_RESPONSAVEL,
} from "@/app/c/melinda/details";
export const pages = Object.keys(catalog);
// Keep incomplete invitations available for private review only.
export const reviewOnly = (slug: string) =>
  (slug === weddingSlug && !catalog[weddingSlug].includes("abertura.mp4")) ||
  (slug === melindaSlug && !confirmationUrl(WHATSAPP_RESPONSAVEL));
export const published = (e: EventRow) =>
  pages.includes(e.slug) &&
  !reviewOnly(e.slug) &&
  e.status === "active" &&
  !expired(e);
export const available = (e: EventRow) => published(e) && accepting(e);
