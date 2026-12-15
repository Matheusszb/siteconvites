import "server-only";
import type { EventRow } from "./model";
import catalog from "./catalog.json";
export const pages = Object.keys(catalog);
export const published = (e: EventRow) =>
  pages.includes(e.slug) && e.status === "active";
export const available = (e: EventRow) =>
  published(e) && e.accepting && Date.parse(e.deadline) >= Date.now();
