import { initialPixKey, type Pix } from "./settings";

function tag(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value;
}
function plain(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim();
}
export function payload({ key, receiver, city }: Pix) {
  const account =
    tag("00", "br.gov.bcb.pix") +
    tag("01", key === initialPixKey ? "+55" + key : key);
  const body =
    "000201" +
    tag("26", account) +
    "5204000053039865802BR" +
    tag("59", plain(receiver).slice(0, 25)) +
    tag("60", plain(city).slice(0, 15)) +
    tag("62", tag("05", "***")) +
    "6304";
  let crc = 0xffff;
  for (const ch of body) {
    crc ^= ch.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++)
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return body + crc.toString(16).toUpperCase().padStart(4, "0");
}
