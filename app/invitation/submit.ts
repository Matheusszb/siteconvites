"use server";
import { ready, eventById, service } from "@/lib/db";
import { available } from "@/lib/registry";
import { slug as externalWedding } from "@/app/c/ana-laura-e-joao-victor/details";
import { EventRow, group, guestAge, site } from "@/lib/model";
import { publicRequestKey } from "@/lib/rsvp-key";
import { whatsapp } from "@/lib/whatsapp";
import { arrivals, answers, beachSlug } from "@/lib/beach";
import { wedding } from "@/app/c/gleidson-e-irene/details";
import { weddingAnswers, weddingWhatsApp } from "@/lib/wedding-response";
import { luciliaResponse } from "@/lib/lucilia-response";
import { luciliaNote, giftDescription } from "@/lib/lucilia-gifts";
import { wedding as lucilia } from "@/app/c/lucilia-e-pedro-henrique/details";
import { z } from "zod";
import { revalidatePath } from "next/cache";
async function challenge(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  try {
    if (process.env.NEXT_PUBLIC_RSVP_BOTID === "1") {
      if (
        secret ||
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
        process.env.VERCEL !== "1" ||
        process.env.NODE_ENV !== "production"
      )
        return false;
      const { checkBotId } = await import("botid/server");
      const verdict = await checkBotId({
        advancedOptions: { checkLevel: "basic" },
      });
      return verdict.isHuman && !verdict.isBot;
    }
    if (
      !token ||
      !secret ||
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
      token.length > 2048
    )
      return false;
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
export type Confirmation = Pick<EventRow, "kind" | "hosts" | "starts_at"> & {
  code: string;
  names: string[];
  url?: string;
};

export async function submit(
  data: unknown,
): Promise<Confirmation | { error: string }> {
  const parsed = group
    .extend({
      manual: z.boolean(),
      ages: z.array(guestAge).max(200).optional(),
      id: z.uuid(),
      slug: z.string().max(90),
      token: z.string(),
      website: z.literal(""),
    })
    .safeParse(data);
  if (!parsed.success || !ready)
    return { error: "Revise os dados informados e tente novamente." };
  const { manual, id, slug, names, tel, token, request_key } = parsed.data;
  const ages = slug === "jamyle" ? parsed.data.ages : undefined;
  if (slug === "jamyle" && ages?.length !== names.length)
    return { error: "Preencha a idade de todos os convidados." };
  if (slug === externalWedding)
    return {
      error: "As presenças deste casamento são confirmadas pelo Casar.com.",
    };
  let actor = null;
  if (manual) actor = (await eventById(id)).user.id;
  else if (!(await challenge(token)))
    return {
      error:
        "Não foi possível validar a verificação de segurança. Tente novamente.",
    };
  const db = service();
  const { data: e, error: readError } = await db
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("slug", slug)
    .maybeSingle();
  if (readError)
    return { error: "Não foi possível consultar o evento. Tente novamente." };
  if (!e || (!manual && !available(e as EventRow)))
    return {
      error:
        "As confirmações estão encerradas ou o convite não está disponível.",
    };
  if (names.length > e.per_group)
    return { error: "O grupo excede o limite do evento." };
  const beach = !manual && slug === beachSlug;
  const isLucilia = !manual && slug === lucilia.slug;
  const luciliaAnswer = isLucilia
    ? luciliaResponse.safeParse(data).data
    : undefined;
  if (isLucilia && !luciliaAnswer)
    return {
      error:
        "Confira a presença, os nomes e a quantidade de adultos e crianças.",
    };
  const iara = slug === "iara-e-john";
  const isWedding = !manual && (slug === wedding.slug || iara);
  const response = isWedding ? weddingAnswers.safeParse(data).data : undefined;
  if (isWedding && (!response || (!response.attendance && names.length !== 1)))
    return { error: "Revise a presença e os acompanhantes informados." };
  const extra = beach ? answers.safeParse(data).data : undefined;
  if (beach && !extra)
    return { error: "Revise a previsão de chegada e o palpite." };
  const { data: code, error } = await db.rpc(
    luciliaAnswer
      ? "record_lucilia_group"
      : response
        ? iara
          ? "record_ij_group"
          : "record_wedding_group"
        : extra
          ? "record_beach_group"
          : ages
            ? "record_jamyle_group"
            : "record_group",
    {
      eid: id,
      names,
      tel,
      request_key: manual ? request_key : publicRequestKey(e.id, names, tel),
      ...(luciliaAnswer
        ? {
            attending: luciliaAnswer.attendance,
            note: luciliaNote(luciliaAnswer),
            categories: luciliaAnswer.categories,
          }
        : response
          ? { attending: response.attendance, note: response.message }
          : extra
            ? { arrival_choice: extra.arrival, prediction: extra.guess || null }
            : ages
              ? { ages, actor }
              : { slug_check: slug, actor }),
    },
  );
  if (error?.message === "conflict")
    return {
      error:
        "Já existe um registro com esses dados. Confira os nomes ou fale com os responsáveis pelo evento.",
    };
  if (error || typeof code !== "string" || !code)
    return {
      error:
        error?.message === "capacity"
          ? "Não há vagas suficientes para esse grupo."
          : error?.message === "closed"
            ? "Confirmações encerradas."
            : "Não foi possível confirmar a gravação. Tente novamente com os mesmos dados.",
    };
  if (manual) revalidatePath("/painel", "layout");
  const guests = ages
    ? names.map(
        (name, i) =>
          name + " (" + ages[i] + (ages[i] === 1 ? " ano)" : " anos)"),
      )
    : names;
  let url = manual ? undefined : whatsapp(e as EventRow, guests, tel);
  if (luciliaAnswer) {
    const destination = e.whatsapp || lucilia.whatsapp;
    url = destination
      ? `https://wa.me/${destination}?text=${encodeURIComponent(
          [
            `Olá, ${lucilia.couple}!`,
            `Casamento: ${lucilia.dateLabel}, às ${lucilia.time}.`,
            `Responsável: ${names[0]}`,
            `Resposta: ${luciliaAnswer.attendance ? "Sim, estarei presente!" : "Não poderei comparecer."}`,
            ...(luciliaAnswer.attendance
              ? [
                  `Adultos: ${luciliaAnswer.categories.filter((c) => c === "adult").length}`,
                  `Crianças: ${luciliaAnswer.categories.filter((c) => c === "child").length}`,
                  `Convidados: ${names.join(", ")}`,
                ]
              : []),
            ...(luciliaAnswer.message
              ? [`Mensagem: ${luciliaAnswer.message}`]
              : []),
            ...(luciliaAnswer.giftChoice
              ? [
                  giftDescription(
                    luciliaAnswer.giftChoice,
                    luciliaAnswer.giftId,
                  ),
                ]
              : []),
            `Código: ${code}`,
          ].join("\n"),
        )}`
      : undefined;
  }
  if (response && !iara)
    url = weddingWhatsApp(
      names,
      response.attendance,
      response.message,
      code,
      tel,
    );
  if (extra && url)
    url += encodeURIComponent(
      "\nChegada: " +
        arrivals[extra.arrival] +
        (extra.guess ? "\nPalpite: " + extra.guess : "") +
        "\nCódigo: " +
        code,
    );
  return {
    code,
    names,
    kind: e.kind,
    hosts: e.hosts,
    starts_at: e.starts_at,
    url,
  };
}
