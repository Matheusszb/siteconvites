import { slug, locationName, wedding, startsAt } from "../details";
function utc(d: Date) {
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}
function escape(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/[,;]/g, "\\$&");
}
// RFC 5545 folds long lines by UTF-8 octets, never within a character.
function fold(line: string) {
  const enc = new TextEncoder();
  let result = "",
    n = 0;
  for (const c of line) {
    const size = enc.encode(c).length;
    if (n + size > 75) {
      result += "\r\n ";
      n = 1;
    }
    result += c;
    n += size;
  }
  return result;
}
export function GET() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MTS Arts//Casamento//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + slug + "@mtsarts.com.br",
    "DTSTAMP:" + utc(new Date()),
    "DTSTART:" + utc(new Date(startsAt)),
    "SUMMARY:" + escape("Casamento de " + wedding.couple),
    "LOCATION:" + escape(locationName),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + slug + '.ics"',
    },
  });
}
