import { event, type DetailsView } from "./details";
const escape = (text: string) =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/[,;]/g, "\\$&");
const utc = (value: string) =>
  new Date(value)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
export function calendar(info: DetailsView, now = new Date()) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MTS Arts//Convites//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.slug}-${utc(info.starts_at)}@mtsarts.com.br`,
    `DTSTAMP:${utc(now.toISOString())}`,
    `DTSTART:${utc(info.starts_at)}`,
    `SUMMARY:${escape(`${event.name} — 15 anos`)}`,
    `LOCATION:${escape([info.venue, info.address].filter(Boolean).join(" — "))}`,
    `DESCRIPTION:${escape("Um sonho, uma história, um momento inesquecível.")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map((line) => {
      let result = "",
        length = 0;
      for (const character of line) {
        const bytes = new TextEncoder().encode(character).length;
        if (length + bytes > 75) {
          result += "\r\n ";
          length = 1;
        }
        result += character;
        length += bytes;
      }
      return result;
    })
    .join("\r\n");
}
