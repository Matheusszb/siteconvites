import { beachSlug } from "@/lib/beach";
import catalog from "@/lib/catalog.json";
export const folder = "/convites/" + beachSlug + "/";
export const media = (file: string) => folder + file;
export const art = (name: string) => media(name + ".webp");
export const files = (catalog as Record<string, string[]>)[beachSlug] ?? [];
export const photo = (name: string) =>
  files.includes(name + ".webp") ? art(name) : undefined;
export const start = "2027-03-27T13:00:00-03:00";
export const area = "Porto das Dunas, Aquiraz, Ceará";
export type Party = {
  id: string;
  address: string;
  location?: { coordinates: string; apple: string };
  starts_at: string;
  venue: string;
  per_group: number;
  accepting: boolean;
  deadline: string;
  expires_at?: string | null;
};
export const proof: Party = {
  id: "",
  address: area,
  venue: "Casa de praia",
  starts_at: start,
  deadline: start,
  per_group: 20,
  accepting: true,
};
export function when(at: string) {
  const d = new Date(at),
    zone = { timeZone: "America/Fortaleza" };
  return {
    date: d.toLocaleDateString("pt-BR", { ...zone, dateStyle: "long" }),
    day: d.toLocaleDateString("pt-BR", { ...zone, weekday: "long" }),
    hour: d
      .toLocaleTimeString("pt-BR", {
        ...zone,
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(/:00$/, "h")
      .replace(":", "h"),
  };
}
export const clips = [
  "01-praia",
  "02-chegada-casa",
  "03-piscina-tacas",
  "04-brinde",
  "05-revelacao",
];
export const scenes = Array.from(
  { length: 6 },
  (_, i) =>
    photo("cena-0" + (i + 1)) ??
    (i === 0
      ? art("praia")
      : i === 1
        ? (photo("casa-01") ?? art("piscina"))
        : art("piscina")),
);
export const portraits = ["eremilson", "carlos", "juntos"].map(art);
// First contact in entrada/4.mp4 at frame 27 (24 fps).
export const contactSeconds = 27 / 24;
export const posters = clips.map((clip, i) => photo(clip) ?? scenes[i]);
