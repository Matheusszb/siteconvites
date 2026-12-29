"use server";
import { access, service, eventById } from "@/lib/db";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { settings, slug } from "../settings";

const extensions = new Map([
  ["image/jpeg", "jpeg"],
  ["image/webp", "webp"],
  ["image/png", "png"],
  ["audio/mpeg", "mp3"],
]);
export async function prepare(type: string) {
  await access(true);
  if (typeof type !== "string") return null;
  const ext = extensions.get(type);
  if (!ext) return null;
  const path = crypto.randomUUID() + "." + ext;
  const { data, error } = await service()
    .storage.from(slug)
    .createSignedUploadUrl(path);
  if (error) return null;
  return { path, token: data.token };
}

export async function saveSettings(id: string, input: unknown) {
  await access(true);
  const { event } = await eventById(id);
  if (event.slug !== slug) notFound();
  const result = settings.safeParse(input);
  if (!result.success) {
    const field = result.error.issues[0].path.join(".");
    return "Revise os dados antes de salvar. Campo inválido: " + field;
  }
  const config = result.data;
  const db = service();
  const bucket = db.storage.from(slug);
  const media = new Set(
    [
      ...config.gallery,
      ...config.gifts.map((g) => g.image),
      config.music,
    ].filter((key) => key?.includes(".")),
  );
  for (const key of media) {
    if (!key) continue;
    const { data, error } = await bucket.info(key);
    if (
      error ||
      !data ||
      extensions.get(data.metadata?.mimetype ?? "") !== key.split(".").pop()
    )
      return "Arquivo inválido ou ausente. Envie novamente.";
  }
  const { data, error } = await db
    .from("jamyle_settings")
    .update({ settings: config })
    .eq("event_id", id)
    .select("event_id")
    .single();
  if (error || !data) return "Não foi possível salvar as alterações.";
  revalidatePath("/c/" + slug);
  return "";
}
