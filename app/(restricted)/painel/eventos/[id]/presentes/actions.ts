"use server";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { z } from "zod";
import { slug } from "@/app/c/felipe-e-mirella/details";
import {
  applyChange,
  change,
  bucket,
  panelPath,
  listing,
  type Listing,
} from "@/app/c/felipe-e-mirella/catalog";
import { catalogForManager } from "./auth";

const reload =
  "A lista mudou em outra aba. Recarregue a página e tente novamente.";
type Result =
  { list: Listing; error?: never } | { error: string; list?: never };
export async function saveGift(
  eventId: string,
  revision: string,
  raw: unknown,
  form?: FormData,
): Promise<Result> {
  const { event, db, user, list } = await catalogForManager(eventId);
  if (!z.uuid().safeParse(revision).success || list.revision !== revision)
    return { error: reload };
  const parsed = change.safeParse(raw);
  if (!parsed.success)
    return { error: "Confira o nome, a descrição e o valor em reais." };
  const op = parsed.data;
  const file = form?.get("photo");
  if (op.op === "save" && op.id === null && list.items.length >= 200)
    return { error: "A lista atingiu o limite de 200 presentes." };
  if (
    (op.op === "save" || op.op === "move") &&
    op.to > list.items.length - (op.id === null ? 0 : 1)
  )
    return { error: "Escolha uma posição válida." };
  if (op.id !== null && !list.items.some((i) => i.id === op.id))
    return { error: reload };
  let photo: string | undefined;
  if (file) {
    if (
      op.op !== "save" ||
      !(file instanceof File) ||
      file.size > 850000 ||
      !file.size ||
      !["image/webp", "image/jpeg"].includes(file.type)
    )
      return { error: "A foto é inválida. Selecione outra imagem." };
    let bytes: Buffer;
    try {
      const picture = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 2500000,
        failOn: "error",
      });
      const info = await picture.metadata();
      if (
        !["webp", "jpeg"].includes(info.format ?? "") ||
        (info.pages ?? 1) !== 1
      )
        throw Error("format");
      bytes = await picture
        .rotate()
        .resize({
          width: 960,
          height: 960,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 86 })
        .toBuffer();
    } catch {
      return {
        error: "Não foi possível ler a foto. Use uma imagem JPG, PNG ou WebP.",
      };
    }
    photo = user.id + "/" + crypto.randomUUID() + ".webp";
    const upload = await db.storage
      .from(bucket)
      .upload(photo, bytes, {
        contentType: "image/webp",
        upsert: false,
        cacheControl: "31536000",
      });
    if (upload.error)
      return {
        error: "Falha ao enviar a foto. Confira sua conexão e tente novamente.",
      };
  }
  const next = applyChange(list.items, op, photo);
  const { data, error } = await db
    .from("fm_gift_lists")
    .update({ items: next })
    .eq("event_id", event.id)
    .eq("revision", revision)
    .select("revision,items")
    .maybeSingle();
  if (error)
    return {
      error: "Não foi possível salvar a lista. Confira os dados e seu acesso.",
    };
  if (!data) return { error: reload };
  revalidatePath("/c/" + slug);
  revalidatePath(panelPath(event.id));
  return { list: listing.parse(data) };
}
