import type { EventRow } from "@/lib/model";
export const slug = "valeria-e-thiago";
export const folder = "/convites/" + slug + "/";
export const message =
  "Com a bênção de Deus e a alegria de nossas famílias, convidamos você para celebrar conosco o nosso casamento.";
export type Details = Pick<
  EventRow,
  | "id"
  | "slug"
  | "starts_at"
  | "deadline"
  | "venue"
  | "address"
  | "accepting"
  | "per_group"
  | "expires_at"
>;
export const proof: Details = {
  id: "",
  slug,
  starts_at: "2027-01-16T11:30:00-03:00",
  deadline: "2027-01-06T23:59:59-03:00",
  venue: "Restaurante Bodegon",
  address: "Estrada da Boiada, 2260 – Aquários, Vinhedo – SP",
  accepting: true,
  per_group: 20,
};
export type View = "intro" | "cover" | "frame" | "share";
export function viewFor(mode?: string): View {
  return mode === "capa" ? "cover" : mode === "quadro" ? "frame" : "intro";
}
