import "server-only";
import { service } from "@/lib/db";
import { photoUrl, listing, type Listing, type PublicList } from "./catalog";
import initial from "./initial-gifts.json";

const draft = listing.parse({
  revision: "00000000-0000-0000-0000-000000000000",
  items: initial,
});
export function visibleList(list: Listing): PublicList {
  return {
    revision: list.revision,
    gifts: list.items
      .filter((item) => item.visible)
      .map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        value: g.value,
        icon: g.icon,
        src: photoUrl(g.photo),
      })),
  };
}
export async function publicGifts(eventId?: string) {
  if (!eventId) return visibleList(draft);
  try {
    const { data, error } = await service()
      .from("fm_gift_lists")
      .select("revision,items")
      .eq("event_id", eventId)
      .single();
    if (error) throw error;
    return visibleList(listing.parse(data));
  } catch {
    console.error("fm_catalog_unavailable");
    return { revision: "", gifts: [] };
  }
}
