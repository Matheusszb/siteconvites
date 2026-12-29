"use server";
import { eventById, service } from "@/lib/db";
import { ageInput, name, phone, Result } from "@/lib/model";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { answers, beachSlug } from "@/lib/beach";
export async function updateGuestCategory(
  _: Result,
  f: FormData,
): Promise<Result> {
  const { event } = await eventById(String(f.get("event")));
  const parsed = z
    .object({ guest: z.uuid(), category: z.enum(["adult", "child"]) })
    .safeParse(Object.fromEntries(f));
  if (event.slug !== "lucilia-e-pedro-henrique" || !parsed.success)
    return { error: "Confira a categoria do convidado." };
  const { error } = await service()
    .from("guests")
    .update({ category: parsed.data.category })
    .eq("event_id", event.id)
    .eq("id", parsed.data.guest)
    .select("id")
    .single();
  if (error)
    return {
      error: "Não foi possível atualizar a categoria. Recarregue a lista.",
    };
  revalidatePath("/painel", "layout");
  return { message: "Categoria atualizada." };
}
export async function updateAnswers(_: Result, f: FormData): Promise<Result> {
  const { event } = await eventById(String(f.get("event")));
  const input = answers
    .extend({ submission: z.uuid() })
    .safeParse(Object.fromEntries(f));
  if (!input.success || event.slug !== beachSlug)
    return { error: "Revise as respostas do grupo." };
  const { arrival, guess, submission } = input.data;
  const { error } = await service()
    .from("rsvp_submissions")
    .update({ arrival, guess: guess || null })
    .eq("id", submission)
    .eq("event_id", event.id)
    .select("id")
    .single();
  if (error) return { error: "Não foi possível atualizar o grupo." };
  revalidatePath("/painel", "layout");
  return { message: "Respostas atualizadas." };
}
export async function manage(_: Result, f: FormData): Promise<Result> {
  if (
    ["cancel", "delete"].includes(String(f.get("op"))) &&
    f.get("confirmed") !== "yes"
  )
    return { error: "Confirme a operação." };
  const { db, event } = await eventById(String(f.get("event")));
  const input = z
    .object({
      op: z.enum(["edit", "cancel", "attendance", "delete"]),
      guest: z.uuid(),
    })
    .safeParse(Object.fromEntries(f));
  if (!input.success)
    return { error: "Operação ou convidado inválido. Recarregue a lista." };
  const { op, guest: gid } = input.data;
  const parsed = z.object({ name, phone }).safeParse(Object.fromEntries(f));
  if (op === "edit" && !parsed.success)
    return { error: "Confira o nome e o telefone com DDD." };
  const age =
    op === "edit" && event.slug === "jamyle"
      ? ageInput.safeParse(f.get("age"))
      : null;
  if (age && !age.success && f.get("age") !== "")
    return { error: "Informe uma idade inteira a partir de zero." };
  const { error } = await db.rpc(age ? "edit_jamyle_guest" : "manage_guest", {
    eid: event.id,
    gid,
    ...(age
      ? { years: age.data ?? null }
      : { op, present: f.get("present") === "true" }),
    full_name: parsed.data?.name ?? null,
    tel: parsed.data?.phone ?? null,
  });
  if (error)
    return { error: "Não foi possível atualizar. Recarregue a lista." };
  revalidatePath("/painel", "layout");
  revalidatePath("/admin", "layout");
  return op === "edit" ? { message: "Dados atualizados." } : {};
}

export async function removeGroup(_: Result, f: FormData): Promise<Result> {
  if (f.get("confirmed") !== "yes")
    return { error: "Confirme a exclusão do grupo." };
  const id = z.uuid().safeParse(f.get("submission"));
  if (!id.success) return { error: "Confirmação inválida." };
  // eventById authorizes the signed-in user through the existing events RLS.
  // Cascading foreign keys remove guests and notifications in this single statement.
  const { event } = await eventById(String(f.get("event")));
  const { error } = await service()
    .from("rsvp_submissions")
    .delete()
    .eq("event_id", event.id)
    .eq("id", id.data);
  if (error)
    return {
      error: "Não foi possível excluir. Recarregue a lista e tente novamente.",
    };
  revalidatePath("/painel", "layout");
  revalidatePath("/admin", "layout");
  return {};
}
