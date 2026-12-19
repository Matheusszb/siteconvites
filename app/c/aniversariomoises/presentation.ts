import { event } from "@/convites/aniversariomoises/config";
import type { EventRow } from "@/lib/model";

const zone = "America/Sao_Paulo";
type Source = Pick<EventRow, "starts_at" | "deadline" | "venue" | "address">;
function calendarDate(at: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(at));
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)!.value)
    .join("-");
}
export function presentation(row?: Source) {
  const clock = /^(\d{1,2})[h:]([0-5]\d)?$/.exec(event.time);
  const configured = clock
    ? `${event.date}T${clock[1].padStart(2, "0")}:${clock[2] || "00"}:00-03:00`
    : undefined;
  const startsAt = row?.starts_at || configured;
  const date = startsAt ? calendarDate(startsAt) : event.date;
  const day = new Date(`${date}T12:00:00-03:00`);
  const venue = row?.venue || event.venue;
  const rawAddress = (row?.address || event.address).trim();
  const address =
    rawAddress === venue.trim() ||
    /^(depois|a definir|em breve|pendente)$/i.test(rawAddress)
      ? ""
      : rawAddress;
  const deadline = row?.deadline || event.deadline;
  const time = startsAt
    ? new Date(startsAt)
        .toLocaleTimeString("pt-BR", {
          timeZone: zone,
          hour: "2-digit",
          minute: "2-digit",
        })
        .replace(":00", "h")
        .replace(":", "h")
    : event.time;
  const mapsUrl = /^https:\/\//i.test(event.mapsUrl)
    ? event.mapsUrl
    : address
      ? "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(address)
      : "";
  return {
    startsAt,
    date,
    time,
    venue,
    address,
    mapsUrl,
    deadline,
    day: date.slice(8),
    month: day.toLocaleDateString("pt-BR", { timeZone: zone, month: "long" }),
    weekday: day.toLocaleDateString("pt-BR", {
      timeZone: zone,
      weekday: "long",
    }),
    dateLabel: day.toLocaleDateString("pt-BR", {
      timeZone: zone,
      dateStyle: "long",
    }),
    deadlineLabel: deadline
      ? new Date(deadline).toLocaleDateString("pt-BR", {
          timeZone: zone,
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "",
  };
}
export type Presentation = ReturnType<typeof presentation>;
