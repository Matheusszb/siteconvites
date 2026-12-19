import { zone, type EventRow } from "@/lib/model";

export const slug = "ana-laura-e-joao-victor";
export const folder = "/convites/" + slug + "/";
export const couple = "Ana Laura & João Victor";
export const confirmation =
  "https://noivos.casar.com/ana-e-joao-2027-03-06#/one-page/_start";

export type WeddingDetails = Pick<EventRow, "starts_at" | "venue" | "address">;
export const proof: WeddingDetails = {
  starts_at: "2027-03-06T19:00:00-03:00",
  venue: "Paróquia Santa Ângela",
  address: "Rua do Professor, 890 – Jardim Irajá",
};
export const reception = {
  venue: "Chácara Alegria",
  address: "Rua B, 15 – Condomínio Recreio Internacional",
};

export function ceremonyDate(instant: string) {
  const date = new Date(instant);
  const format = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleString("pt-BR", { timeZone: zone, ...options });
  const weekday = format({ weekday: "long" });
  return {
    numeric: format({
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).replaceAll("/", " . "),
    long: format({ day: "2-digit", month: "long", year: "numeric" }),
    weekday: weekday[0].toUpperCase() + weekday.slice(1),
    time: format({
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).replace(":", "h"),
  };
}
