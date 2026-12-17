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

export type Celebration = Party & {
  sample: boolean;
  slug: string;
  hosts: readonly [
    { name: string; age: number },
    { name: string; age: number },
  ];
  district: string;
  city: string;
  state: string;
  portraits: string[];
  films: { src?: string; poster: string }[];
  gallery: string[];
  galleryLink?: string;
  scenery: string[];
  music: string;
};

export const template = "/modelos/brindes/";
export const art = (name: string) => template + name + ".webp";
export const firstNames = (e: Celebration) =>
  e.hosts.map((h) => h.name.split(" ")[0]);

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

export const contactSeconds = 27 / 24;
