import "server-only";
import { clips, type Party, type Celebration } from "./presentation";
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
export const proof: Party = {
  id: "",
  address: area,
  venue: "Casa de praia",
  starts_at: start,
  deadline: start,
  per_group: 20,
  accepting: true,
};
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

export function birthdayParty(e: Party): Celebration {
  return {
    ...e,
    sample: false,
    slug: beachSlug,
    hosts: [
      { name: "Eremilson Moura", age: 33 },
      { name: "Carlos A Botella", age: 62 },
    ],
    district: "Porto das Dunas",
    city: "Aquiraz, Ceará",
    state: "Aquiraz, CE",
    portraits,
    films: clips.map((name, i) => ({
      src: files.includes(name + ".mp4") ? media(name + ".mp4") : undefined,
      poster: photo(name) ?? scenes[i],
    })),
    gallery: files.filter((f) => /^casa-\d+\.webp$/.test(f)).map(media),
    galleryLink: "https://www.airbnb.com.br/rooms/18499529",
    scenery: [scenes[0], scenes[2]],
    music: media(files.includes("musica.mp3") ? "musica.mp3" : "mar.mp3"),
  };
}
