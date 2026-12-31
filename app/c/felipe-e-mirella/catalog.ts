import { z } from "zod";
import { folder, slug } from "./details";

export const bucket = slug + "-presentes";
export const panelPath = (id: string) => "/painel/eventos/" + id + "/presentes";
export function photoUrl(photo: string | null) {
  if (!photo) return null;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL && photo.startsWith("originais/"))
    return folder + "presentes/" + photo.split("/")[1];
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/" +
    bucket +
    "/" +
    photo
  );
}

export const iconKeys = ["sofa", "boleto", "piscina", "churrasqueira"] as const;
const field = (size: number) => z.string().trim().min(1).max(size);
const fields = z.object({
  name: field(100),
  description: field(240),
  value: z.number().positive().max(999999.99).multipleOf(0.01),
  visible: z.boolean(),
});
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
export const giftSchema = fields.extend({
  id,
  photo: z
    .string()
    .regex(
      /^(?:originais\/[a-z0-9-]{1,64}|[a-f0-9-]{36}\/[a-f0-9-]{36})\.webp$/,
    )
    .nullable(),
  icon: z.enum(iconKeys).nullable(),
});
export type GiftItem = z.infer<typeof giftSchema>;
export const listing = z.object({
  revision: z.uuid(),
  items: z.array(giftSchema).max(200),
});
export type Listing = z.infer<typeof listing>;
export type PublicGift = Omit<GiftItem, "visible" | "photo"> & {
  src: string | null;
};
export type PublicList = { revision: string; gifts: PublicGift[] };
export const change = z.discriminatedUnion("op", [
  fields.extend({
    op: z.literal("save"),
    id: id.nullable(),
    to: z.int().min(0).max(199),
    resetPhoto: z.boolean(),
  }),
  z.object({ op: z.literal("delete"), id }),
  z.object({ op: z.literal("toggle"), id }),
  z.object({ op: z.literal("move"), id, to: z.int().min(0).max(199) }),
]);
export type Change = z.infer<typeof change>;

export function applyChange(
  items: GiftItem[],
  operation: Change,
  upload?: string,
) {
  const next = items.slice();
  const i = items.findIndex((g) => g.id === operation.id);
  const old = items[i];
  if (!old && operation.id !== null) throw Error("gone");
  if (operation.op === "save") {
    if (!old && items.length >= 200) throw Error("limit");
    const record: GiftItem = {
      id: old?.id ?? crypto.randomUUID(),
      name: operation.name,
      description: operation.description,
      value: operation.value,
      visible: operation.visible,
      icon: old?.icon ?? null,
      photo: upload ?? (operation.resetPhoto ? null : (old?.photo ?? null)),
    };
    if (old) next.splice(i, 1);
    if (operation.to > next.length) throw Error("position");
    next.splice(operation.to, 0, record);
  } else if (operation.op === "toggle") {
    next[i] = { ...old, visible: !old.visible };
  } else {
    next.splice(i, 1);
    if (operation.op === "move") {
      if (operation.to >= items.length) throw Error("invalid position");
      next.splice(operation.to, 0, old);
    }
  }
  return next;
}
