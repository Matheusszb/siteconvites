"use server";
import { ready, eventById, service } from "@/lib/db";
import { available } from "@/lib/registry";
import { EventRow, group, Result, site } from "@/lib/model";
import { whatsapp } from "@/lib/whatsapp";
import { z } from "zod";
import { revalidatePath } from "next/cache";
async function challenge(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!token || !secret || token.length > 2048) return false;
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(8000),
      },
    );
    const result = await res.json();
    return (
      result.success === true &&
      result.action === "rsvp" &&
      result.hostname === new URL(site).hostname
    );
  } catch {
    return false;
  }
}
export async function submit(data: unknown): Promise<Result> {
  const parsed = group
    .extend({
      manual: z.boolean(),
      id: z.uuid(),
      slug: z.string().max(90),
      token: z.string(),
      website: z.literal(""),
    })
    .safeParse(data);
  if (!parsed.success || !ready)
    return { error: "Revise os dados informados e tente novamente." };
  const { manual, id, slug, names, tel, token, request_key } = parsed.data;
  let actor = null;
  if (manual) actor = (await eventById(id)).user.id;
  else if (!(await challenge(token)))
    return {
      error:
        "Não foi possível validar a verificação de segurança. Tente novamente.",
    };
  const db = service();
  const { data: e } = await db
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("slug", slug)
    .maybeSingle();
  if (!e || (!manual && !available(e as EventRow)))
    return {
      error:
        "As confirmações estão encerradas ou o convite não está disponível.",
    };
  if (names.length > e.per_group)
    return { error: "O grupo excede o limite do evento." };
  const { data: code, error } = await db.rpc("record_group", {
    eid: id,
    slug_check: slug,
    names,
    tel,
    request_key,
    actor,
  });
  if (error || !code)
    return {
      error:
        error?.message === "capacity"
          ? "Não há vagas suficientes para esse grupo."
          : error?.message === "closed"
            ? "Confirmações encerradas."
            : "Não foi possível confirmar a gravação. Confira com os responsáveis antes de reenviar.",
    };
  if (manual) revalidatePath("/painel", "layout");
  return {
    code,
    names,
    url: manual ? undefined : whatsapp(e as EventRow, names, tel),
  };
}
