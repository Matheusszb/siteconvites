import "server-only";
import type { Party } from "./details";

export const houseAddress = "Via Local, 19, Casa, Aquiraz, Ceará 61700-000";

// Keep the shared Apple pin out of the public model and retire it if the venue changes.
export function withLocation(event: Party): Party {
  if (event.address.trim() !== houseAddress) return event;
  return {
    ...event,
    location: {
      coordinates: "-3.851714,-38.391689",
      apple: "https://maps.apple/p/.VFtgGsMUtPR9C",
    },
  };
}
