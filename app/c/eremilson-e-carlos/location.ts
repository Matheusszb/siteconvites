import "server-only";
import { birthdayParty } from "./details";
import type { Party } from "./presentation";

export const houseAddress = "Via Local, 19, Casa, Aquiraz, Ceará 61700-000";

// Keep the shared Apple pin out of the public model and retire it if the venue changes.
export function withLocation(data: Party) {
  const event = birthdayParty(data);
  if (event.address.trim() !== houseAddress) return event;
  return {
    ...event,
    location: {
      coordinates: "-3.851714,-38.391689",
      apple: "https://maps.apple/p/.VFtgGsMUtPR9C",
    },
  };
}
