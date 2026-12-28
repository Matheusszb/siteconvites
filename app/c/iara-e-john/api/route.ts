import { z } from "zod";
import sharp from "sharp";
import { name, group } from "@/lib/model";
import { methods } from "../details";
import * as store from "../store";

const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
const invalid = () => fail("Confira os dados informados.");
const denied = () => fail("Acesso restrito.", 403);
const failed = () => fail("Não foi possível concluir. Tente novamente.", 503);

export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("photo");
    if (id) {
      if (!z.uuid().safeParse(id).success || !(await store.adminId()))
        return denied();
      const file = await store.photo(id);
      if (!file) return fail("Foto indisponível.", 404);
      return new Response(new Uint8Array(file), {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "private, no-store",
        },
      });
    }
    if (!(await store.active())) return denied();
    const params = new URL(req.url).searchParams;
    if (params.has("giftImage")) {
      const item = giftId.safeParse(Number(params.get("giftImage"))),
        version = z.uuid().safeParse(params.get("v"));
      if (!item.success || !version.success) return invalid();
      const data = await store.giftArtwork(item.data, version.data);
      if (!data) return fail("Imagem indisponível.", 404);
      return new Response(new Uint8Array(Buffer.from(data, "base64")), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, max-age=3600",
        },
      });
    }
    const { items, payment } = await store.registry();
    const visible = items.filter((g) => g.state !== "presenteado");
    return reply(params.has("catalog") ? { items: visible, payment } : visible);
  } catch {
    return failed();
  }
}

const giftId = z.number().int().positive();
const storeLink = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((candidate) => {
    try {
      const url = new URL(candidate);
      return (
        /^https?:[/][/]/i.test(candidate) &&
        !url.username &&
        !url.password &&
        !!url.hostname
      );
    } catch {
      return false;
    }
  });
const entry = z.object({
  id: giftId.nullable(),
  title: z.string().trim().min(2).max(100),
  category: z.number().int().min(0).max(2),
  price: z.number().int().min(1).max(99999999),
  url: storeLink,
});
async function saveProduct(form: FormData) {
  if (!(await store.adminId())) return denied();
  const value = entry.safeParse({
    id: form.get("id") ? Number(form.get("id")) : null,
    title: form.get("title"),
    category: form.has("category") ? Number(form.get("category")) : null,
    price: Number(form.get("price")),
    url: form.get("url"),
  });
  if (!value.success)
    return fail("Confira o nome, o preço, a categoria e o link da loja.");
  const { id, ...item } = value.data;
  const file = form.get("artwork");
  let webp: Buffer | undefined;
  if (file instanceof File && file.size) {
    if (file.size > 4200000) return fail("Escolha uma imagem de até 4 MB.");
    const photo = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 40000000,
    });
    const info = await photo.metadata().catch(() => null);
    if (!info || !["jpeg", "png", "webp", "heif", "avif"].includes(info.format))
      return fail("Escolha uma foto em JPG, PNG ou WebP.");
    const thumb = await photo
      .rotate()
      .flatten({ background: "#ffffff" })
      .resize(720, 576, { fit: "contain", background: "#ffffff" })
      .webp({ quality: 82 })
      .toBuffer()
      .catch(() => null);
    if (!thumb || thumb.length > 260000)
      return fail("Não foi possível preparar essa imagem. Escolha outra foto.");
    webp = thumb;
  }
  if (!webp && !id) return fail("Selecione a imagem do presente.");
  const saved = await store.saveGift(id, item, webp);
  return saved
    ? reply({ ok: true })
    : fail(
        "Já existe um presente com esse nome ou o cadastro foi alterado.",
        409,
      );
}
const action = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("report"),
    id: giftId,
    guest: name,
    method: z.enum(methods),
  }),
  z.object({ op: z.literal("confirm"), id: giftId, guest: name }),
  z.object({
    op: z.literal("release"),
    id: giftId,
    guest: name,
    previous: z.enum(["reservado", "presenteado"]),
  }),
  z.object({ op: z.literal("archive"), id: giftId }),
  z.object({
    op: z.literal("move"),
    id: giftId,
    position: z.number().int().positive(),
  }),
  z.object({
    op: z.literal("payment"),
    url: storeLink.refine((link) => link.startsWith("https://")),
  }),
  z.object({ op: z.literal("erase"), id: z.uuid() }),
  z.object({ op: z.literal("remove"), id: z.uuid() }),
  z.object({ op: z.literal("login"), password: z.string().max(128) }),
  group.extend({ op: z.literal("answer"), attendance: z.boolean() }),
]);
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    new URL(origin).host !== req.headers.get("host") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return denied();
  try {
    if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
      if (
        Number(req.headers.get("content-length")) > 4400000 ||
        !(await store.active())
      )
        return invalid();
      const form = await req.formData();
      if (form.get("op") === "product") return saveProduct(form);
      const guest = name.safeParse(form.get("guest")),
        file = form.get("photo");
      if (!guest.success || !(file instanceof File) || file.size > 4200000)
        return invalid();
      const input = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 40000000,
      });
      const info = await input.metadata().catch(() => null);
      if (
        !info ||
        !["jpeg", "png", "webp", "heif", "avif"].includes(info.format)
      )
        return fail("Selecione uma foto válida.");
      const image = await input.rotate().jpeg({ quality: 94 }).toBuffer();
      if (image.length > 4200000)
        return fail("A foto excede o tamanho permitido.");
      await store.savePhoto(guest.data, image);
      return reply({ ok: true });
    }
    if (
      Number(req.headers.get("content-length")) > 65536 ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return invalid();
    const data = action.safeParse(await req.json().catch(() => null));
    if (!data.success) return invalid();
    const a = data.data;
    if (a.op === "login")
      return (await store.login(a.password)) ? reply({ ok: true }) : denied();
    if (a.op === "answer") {
      if (
        !store.local ||
        a.names.length > 200 ||
        (!a.attendance && a.names.length > 1)
      )
        return invalid();
      return store.respond({
        id: a.request_key,
        names: a.names,
        attendance: a.attendance,
        phone: a.tel,
      })
        ? reply({ ok: true })
        : fail("Resposta já registrada.", 409);
    }
    if (a.op === "report") {
      if (!(await store.active())) return denied();
      return (await store.change(
        a.id,
        "reservado",
        a.guest,
        "disponível",
        undefined,
        a.method,
      ))
        ? reply({ ok: true })
        : fail(
            "Este presente já tem um registro. Se você já pagou, entre em contato com os noivos.",
            409,
          );
    }
    if (!(await store.adminId())) return denied();
    let ok = false;
    switch (a.op) {
      case "confirm":
        ok = await store.change(
          a.id,
          "presenteado",
          a.guest,
          "reservado",
          a.guest,
        );
        break;
      case "release":
        ok = await store.change(a.id, "disponível", null, a.previous, a.guest);
        break;
      case "archive":
        return (await store.archiveGift(a.id))
          ? reply({ ok: true })
          : fail(
              "Libere o presente antes de excluir. Atualize o painel para conferir o status.",
              409,
            );
      case "move":
        ok = await store.moveGift(a.id, a.position);
        break;
      case "payment":
        ok = await store.updatePayment(a.url);
        break;
      case "erase":
        ok = await store.erase(a.id);
        break;
      case "remove":
        ok = store.local && store.removeAnswer(a.id);
        break;
    }
    return ok
      ? reply({ ok: true })
      : fail("Confira se o registro já existe ou foi alterado.", 409);
  } catch {
    return failed();
  }
}
