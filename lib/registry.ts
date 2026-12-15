import "server-only";
import { accepting, expired, type EventRow } from "./model";
import catalog from "./catalog.json";
export const pages = Object.keys(catalog);
export const published = (e: EventRow) =>
  pages.includes(e.slug) && e.status === "active" && !expired(e);
export const available = (e: EventRow) => published(e) && accepting(e);
