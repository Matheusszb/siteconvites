"use server";
import { access, service } from "@/lib/db";
import { eventInput, phone, Result, site } from "@/lib/model";
import { pages } from "@/lib/registry";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
const profile = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().toLowerCase(),
  phone: z.union([z.literal("").transform(() => null), phone]),
});
export async function client(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  const parsed = profile.safeParse(Object.fromEntries(f));
  if (!parsed.success)
    return { error: "Revise nome, e-mail e telefone com DDD." };
  const root = service(),
    data = parsed.data,
    id = f.get("id");
  if (!id) {
    const { data: created, error } = await root.auth.admin.inviteUserByEmail(
      data.email,
      { redirectTo: site + "/nova-senha" },
    );
    if (error || !created.user)
      return {
        error:
          "Falha ao convidar. Confira se o e-mail já existe e se o envio está configurado.",
      };
    const result = await root
      .from("profiles")
      .insert({ ...data, id: created.user.id });
    if (result.error)
      return {
        error:
          "Convite enviado, mas o perfil não foi gravado. Confira a conta no Supabase antes de prosseguir.",
      };
  } else {
    if (!z.uuid().safeParse(id).success) return { error: "Conta inválida." };
    const { data: old } = await db
      .from("profiles")
      .select("email,platform_roles(user_id)")
      .eq("id", id)
      .single();
    if (
      !old ||
      (old.platform_roles &&
        (!Array.isArray(old.platform_roles) || old.platform_roles.length))
    )
      return { error: "Conta protegida." };
    if (old.email !== data.email) {
      const result = await root.auth.admin.updateUserById(String(id), {
        email: data.email,
        email_confirm: true,
      });
      if (result.error)
        return { error: "Não foi possível alterar o e-mail de acesso." };
    }
    const result = await root
      .from("profiles")
      .update({ ...data, active: f.has("active") })
      .eq("id", id);
    if (result.error)
      return {
        error: "Falha ao salvar. Confira o e-mail e o perfil no Supabase.",
      };
  }
  revalidatePath("/admin", "layout");
  return {
    message: id ? "Cliente atualizado." : "Convite de ativação solicitado.",
  };
}
export async function save(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  const parsed = eventInput.safeParse(Object.fromEntries(f)),
    members = z.array(z.uuid()).safeParse(f.getAll("members"));
  if (!parsed.success || !members.success)
    return {
      error: "Revise os campos, o slug, os limites e o WhatsApp com DDD.",
    };
  const e = parsed.data;
  if (Date.parse(e.deadline) > Date.parse(e.starts_at))
    return { error: "O prazo deve terminar até o início do evento." };
  if (e.status === "active" && !pages.includes(e.slug))
    return {
      error:
        "Página personalizada ausente. Salve como rascunho até que o código esteja pronto.",
    };
  const { data, error } = await db.rpc("save_event", {
    data: e,
    members: members.data,
  });
  if (error)
    return {
      error:
        error.code === "23505"
          ? "Slug já cadastrado."
          : error.message === "capacity"
            ? "O limite é inferior ao total confirmado."
            : error.message === "stale"
              ? "O evento mudou. Atualize a página."
              : "Falha ao gravar o evento.",
    };
  revalidatePath("/admin", "layout");
  if (!e.id) redirect("/admin/convites/" + data);
  return { message: "Evento atualizado." };
}
export async function remove(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  if (f.get("confirmed") !== "yes") return { error: "Confirme a exclusão." };
  const id = z.uuid().parse(f.get("id"));
  const { error } = await db
    .from("events")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) return { error: "Não foi possível excluir o evento." };
  revalidatePath("/admin", "layout");
  redirect("/admin/convites");
}
