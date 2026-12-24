import type { EventRow } from "@/lib/model";

export const event = {
  slug: "ana-carolina",
  name: "Ana Carolina",
  age: 15,
  starts_at: "2027-04-24T21:00:00-03:00",
  venue: "Av. de Santa Cruz, 5656",
  address: "Bangu — Rio de Janeiro/RJ",
  whatsapp: "5521997697320",
  groupLimit: 20,
};
export const art = (name: string) => `/convites/${event.slug}/${name}.webp`;
type Details = Pick<EventRow, "starts_at" | "venue" | "address">;
export function presentation(row?: Details) {
  const info = { ...event, ...row };
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      ...options,
    }).format(new Date(info.starts_at));
  const location = [info.venue, info.address].filter(Boolean).join(" — ");
  return {
    starts_at: info.starts_at,
    venue: info.venue,
    address: info.address,
    dateLabel: format({ day: "numeric", month: "long", year: "numeric" }),
    weekday: format({ weekday: "long" }),
    time: format({ hour: "2-digit", minute: "2-digit" }).replace(":00", "h"),
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(location),
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=" +
      encodeURIComponent(location) +
      "&z=16&hl=pt-BR&output=embed",
  };
}
export type DetailsView = ReturnType<typeof presentation>;

export const gifts = [
  {
    name: "Roupas",
    icon: "clothes",
    items: ["Short/calça: G", "Blusa/cropped: M"],
  },
  {
    name: "Calçados",
    icon: "shoes",
    items: ["Sandália: 37/38", "Tênis: 37/38", "Rasteirinha: 37/38"],
  },
  {
    name: "Perfumes",
    icon: "perfume",
    note: "Fragrâncias de preferência",
    items: [
      "Egeo Dolce",
      "Floratta Rose",
      "Lily Lumière",
      "Tododia Ameixa e Flor de Cerejeira",
      "Cuide-se Bem Beijinho",
      "Vakinha Cookie",
      "Body splash da vaquinha",
      "Tododia Ameixa e Baunilha",
    ],
  },
  {
    name: "Hidratantes",
    icon: "cream",
    items: [
      "Cuide-se Bem Deleite 400 ml",
      "Cuide-se Bem Beijinho",
      "Egeo Dolce Merengue",
      "Cuide-se Bem Nuvem",
      "Cuide-se Bem Morango e Leite",
    ],
  },
  {
    name: "Acessórios",
    icon: "jewelry",
    note: "Preferência pela cor prata.",
    items: [
      "Colar de aço antialérgico",
      "Brinco de aço antialérgico",
      "Pulseira",
      "Anel",
    ],
  },
] as const;
