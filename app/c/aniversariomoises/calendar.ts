import { event } from "@/convites/aniversariomoises/config";
import type { Presentation } from "./presentation";

function escape(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/[,;]/g, "\\$&");
}
function fold(line: string) {
  let result = "",
    length = 0;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    if (length + size > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += char;
    length += size;
  }
  return result;
}
export function calendar(info: Presentation) {
  const utc = (at: string) =>
    new Date(at)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MTS Arts//Convites//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.slug}-${info.date}@mtsarts.com.br`,
    `DTSTAMP:${utc(new Date().toISOString())}`,
    info.startsAt
      ? `DTSTART:${utc(info.startsAt)}`
      : `DTSTART;VALUE=DATE:${info.date.replaceAll("-", "")}`,
    `SUMMARY:${escape(`Aniversário de ${event.name} — ${event.age} anos`)}`,
    `LOCATION:${escape([info.venue, info.address].filter(Boolean).join(", "))}`,
    "DESCRIPTION:Venha celebrar comigo!",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
