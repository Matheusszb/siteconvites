import type { EventRow } from "@/lib/model";
export const event = {
  slug: "yasmin",
  name: "Yasmym",
  age: 15,
  starts_at: "2027-02-20T19:00:00-03:00",
  deadline: "2027-02-10T23:59:59-03:00",
  venue: "Fazenda São Raimundo",
  address: "Casa da aniversariante",
  whatsapp: "5599992057855",
  groupLimit: 20,
  // Link e coordenadas exatos fornecidos pelo responsável. Não geocodificar.
  mapsUrl:
    "https://www.google.com/maps/place/5°27'05.1\"S+47°42'58.2\"W/@-5.4514018,-47.7187357,1106m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d-5.4514018!4d-47.7161608?hl=pt-BR&entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
  mapCoordinates: "-5.4514018,-47.7161608",
  // Vídeo e música fornecidos pelo usuário; a mesma faixa atravessa a abertura.
  video: "/convites/yasmin/abertura.mp4",
  music: "/convites/yasmin/musica.mp3",
};
export const art = (name: string) => `/convites/${event.slug}/${name}.webp`;
type Details = Pick<EventRow, "starts_at" | "deadline" | "venue" | "address">;
export function presentation(row?: Details) {
  const info = { ...event, ...row };
  const format = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      ...options,
    }).format(new Date(value));
  return {
    starts_at: info.starts_at,
    deadline: info.deadline,
    venue: info.venue,
    address: info.address,
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=" +
      event.mapCoordinates +
      "&z=16&hl=pt-BR&output=embed",
    mapsUrl:
      /^https:\/\/(www\.)?(google\.[^/]+\/maps|maps\.google\.[^/]+\/|maps\.app\.goo\.gl\/)/i.test(
        event.mapsUrl,
      )
        ? event.mapsUrl
        : "",
    dateLabel: format(info.starts_at, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    weekday: format(info.starts_at, { weekday: "long" }),
    time: format(info.starts_at, {
      hour: "2-digit",
      minute: "2-digit",
    }).replace(":00", "h"),
    deadlineLabel: format(info.deadline, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}
export type DetailsView = ReturnType<typeof presentation>;
