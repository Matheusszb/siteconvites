import "server-only";
import { service } from "@/lib/db";
import { settings, asset, type Settings } from "./settings";

export async function readSettings(id: string) {
  const { data, error } = await service()
    .from("jamyle_settings")
    .select("settings")
    .eq("event_id", id)
    .single();
  if (error) throw error;
  return settings.parse(data.settings);
}
export function publicMedia(config: Settings) {
  const bucket = service().storage.from("jamyle");
  const url = (key: string) =>
    key.includes(".") ? bucket.getPublicUrl(key).data.publicUrl : asset(key);
  return {
    ...config,
    gallery: config.gallery.map(url),
    music: config.music ? url(config.music) : null,
    gifts: config.gifts.map((g) => ({ ...g, image: url(g.image) })),
  };
}
