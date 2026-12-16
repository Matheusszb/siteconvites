"use server";
import { access, clients, rows } from "@/lib/db";
import { weddingMembers } from "@/lib/wedding-members";
import { proof, slug } from "@/app/c/valeria-e-thiago/details";
import type { Result } from "@/lib/model";
import { revalidatePath } from "next/cache";
export async function connectWedding(): Promise<Result> {
  const { db } = await access(true);
  const ids = weddingMembers(await clients());
  if (!ids.length)
    return {
      error:
        "Não foi possível identificar as contas de Valéria e Thiago com segurança. Abra Gerenciar e selecione os clientes responsáveis.",
    };
  const { data: existing, error } = await db
    .from("events")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) return { error: "Não foi possível consultar o convite." };
  const members = existing ? await rows("event_members", existing.id) : [];
  const { id: _, ...details } = proof;
  const event = existing ?? {
    ...details,
    title: "Valéria & Thiago",
    hosts: "Valéria & Thiago",
    kind: "Casamento",
    whatsapp: null,
    capacity: null,
    status: "draft",
    accepting: true,
  };
  const result = await db.rpc("save_event", {
    data: event,
    members: [...new Set([...ids, ...members.map((m) => m.user_id)])],
  });
  if (result.error)
    return {
      error:
        result.error.code === "23505"
          ? "O convite já foi cadastrado. Atualize a página."
          : "Não foi possível vincular. Atualize a página e tente novamente.",
    };
  revalidatePath("/admin", "layout");
  revalidatePath("/painel", "layout");
  return {
    message: "Responsáveis vinculados ao convite.",
  };
}

export async function disconnectWedding(
  _: Result,
  f: FormData,
): Promise<Result> {
  if (f.get("confirmed") !== "yes")
    return { error: "Confirme a desvinculação." };
  const { db } = await access(true);
  const { data: event, error } = await db
    .from("events")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !event) return { error: "Convite indisponível." };
  if (f.get("updated_at") !== event.updated_at)
    return {
      error: "O convite foi alterado. Atualize a página antes de desvincular.",
    };
  const saved = await db.rpc("save_event", { data: event, members: [] });
  if (saved.error)
    return {
      error:
        "Não foi possível desvincular. Atualize a página e tente novamente.",
    };
  revalidatePath("/admin", "layout");
  revalidatePath("/painel", "layout");
  return { message: "Responsáveis desvinculados." };
}
