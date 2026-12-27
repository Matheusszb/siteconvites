import type { EventRow } from "@/lib/model";

export const event = {
  slug: "nina",
  title: "Nina Grohmann | 15 anos",
  hosts: "Nina Grohmann",
  kind: "15 anos",
  starts_at: "2027-02-27T20:00:00-03:00",
  venue: "Essência Eventos",
  address: "https://maps.app.goo.gl/2uGWU1XzdTZyaJY79?g_st=awb",
  per_group: 20,
};

export const media = `/convites/${event.slug}`;

export function presentation(row: Pick<EventRow, "venue" | "address"> = event) {
  const start = new Date(event.starts_at);
  const format = (options: Intl.DateTimeFormatOptions) =>
    start.toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      ...options,
    });
  const mapsLink =
    /^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps)\//i.test(
      row.address,
    );
  const street =
    row.address === event.address
      ? "Rua Paes de Linhares, 898, Vila Fiori, Sorocaba - SP"
      : mapsLink
        ? ""
        : row.address;
  const mapQuery = encodeURIComponent(
    [row.venue, street].filter(Boolean).join(", "),
  );
  return {
    mapEmbed:
      "https://maps.google.com/maps?hl=pt-BR&z=16&output=embed&q=" + mapQuery,
    start: event.starts_at,
    date: format({ dateStyle: "long" }),
    time: format({ timeStyle: "short" }).replace(":00", "h"),
    venue: event.venue,
    map: mapsLink
      ? row.address
      : "https://www.google.com/maps/search/?api=1&query=" + mapQuery,
  };
}
