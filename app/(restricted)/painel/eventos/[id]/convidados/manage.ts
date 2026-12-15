"use server";
import { eventById } from "@/lib/db";
import { name, phone, Result } from "@/lib/model";
import { revalidatePath } from "next/cache";
import { z } from "zod";
export async function manage(_: Result, f: FormData): Promise<Result> {
  if (f.get("op") === "cancel" && f.get("confirmed") !== "yes")
    return { error: "Confirme o cancelamento." };
  const { db, event } = await eventById(String(f.get("event")));
  const op = z.enum(["edit", "cancel", "attendance"]).parse(f.get("op")),
    gid = z.uuid().parse(f.get("guest"));
  const parsed = z.object({ name, phone }).safeParse(Object.fromEntries(f));
  if (op === "edit" && !parsed.success)
    return { error: "Confira o nome e o telefone com DDD." };
  const { error } = await db.rpc("manage_guest", {
    eid: event.id,
    gid,
    op,
    present: f.get("present") === "true",
    full_name: parsed.data?.name ?? null,
    tel: parsed.data?.phone ?? null,
  });
  if (error)
    return { error: "Não foi possível atualizar. Recarregue a lista." };
  revalidatePath("/painel", "layout");
  return op === "edit" ? { message: "Dados atualizados." } : {};
}
