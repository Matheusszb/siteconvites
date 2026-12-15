"use server";
import { access, clients, rows } from "@/lib/db";
import { weddingMembers } from "@/lib/wedding-members";
import { proof, slug } from "@/app/c/valeria-e-thiago/details";
import { reviewOnly } from "@/lib/registry";
import type { Result } from "@/lib/model";
import { revalidatePath } from "next/cache";
export async function connectWedding(): Promise<Result> {
  const { db } = await access(true);
  if (reviewOnly(slug))
    return { error: "Inclua o vídeo de abertura antes de ativar." };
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
  if (existing?.expires_at && Date.parse(existing.expires_at) <= Date.now())
    return {
      error: "O convite está expirado. Revise a expiração em Gerenciar.",
    };
  if (existing && ["disabled", "archived"].includes(existing.status))
    return {
      error:
        "O convite está desativado ou arquivado. Revise seu status em Gerenciar.",
    };
  const members = existing ? await rows("event_members", existing.id) : [];
  const { id: _, ...details } = proof;
  const event = existing ?? {
    ...details,
    title: "Valéria & Thiago",
    hosts: "Valéria & Thiago",
    kind: "Casamento",
    whatsapp: null,
    capacity: null,
  };
  if (Date.parse(event.deadline) < Date.now())
    return {
      error: "O prazo de confirmação terminou. Revise o prazo em Gerenciar.",
    };
  const result = await db.rpc("save_event", {
    data: { ...event, status: "active", accepting: true },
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
    message:
      "Convite ativo e vinculado aos responsáveis. As confirmações aparecerão nos painéis autorizados.",
  };
}
