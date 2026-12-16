import { createHash } from "node:crypto";

// Public retries from another tab/device must use the same request_id.
// record_group checks the original values under its event lock before
// returning an existing code. Manual entries keep their own request IDs.
export function publicRequestKey(
  eventId: string,
  names: string[],
  tel: string,
) {
  const group = names.map((name) =>
    name.normalize("NFC").replace(/\s+/g, " ").toLowerCase(),
  );
  const bytes = createHash("sha256")
    .update(JSON.stringify([eventId, group, tel]))
    .digest();
  // UUIDv8 with the RFC variant, using the first 128 bits of the digest.
  bytes[6] = (bytes[6] & 0x0f) | 0x80;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex", 0, 16);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}
