import { event, type DetailsView } from "./details";
const escape = (value: string) =>
  value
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
    `SUMMARY:${escape("Ana Carolina — 15 anos")}`,
    `LOCATION:${escape([info.venue, info.address].filter(Boolean).join(" — "))}`,
    `DESCRIPTION:${escape("Uma noite de encanto, sonhos e magia.")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map((line) => {
      let folded = "",
        length = 0;
      for (const char of line) {
        const bytes = new TextEncoder().encode(char).length;
        if (length + bytes > 75) {
          folded += "\r\n ";
          length = 1;
        }
        folded += char;
        length += bytes;
      }
      return folded;
    })
    .join("\r\n");
}
