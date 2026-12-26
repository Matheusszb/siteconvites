import type { EventRow } from "@/lib/model";

export const event = {
  slug: "nina",
  title: "Nina Grohmann | 15 anos",
  hosts: "Nina Grohmann",
  kind: "15 anos",
  starts_at: "2027-02-27T19:00:00-03:00",
  venue: "Essência Eventos",
  address: "https://maps.app.goo.gl/2uGWU1XzdTZyaJY79?g_st=awb",
  per_group: 20,
};

export const media = `/convites/${event.slug}`;

export function presentation(
  row: Pick<EventRow, "starts_at" | "venue" | "address"> = event,
) {
  const start = new Date(row.starts_at);
  const format = (options: Intl.DateTimeFormatOptions) =>
    start.toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      ...options,
    });
  const mapsLink =
    /^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps)\//i.test(
      row.address,
    );
  return {
    start: row.starts_at,
    date: format({ dateStyle: "long" }),
    time: format({ timeStyle: "short" }).replace(":00", "h"),
    venue: row.venue,
    address: mapsLink ? "" : row.address,
    map: mapsLink
      ? row.address
      : "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent([row.venue, row.address].filter(Boolean).join(", ")),
  };
}
