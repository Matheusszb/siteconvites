"use server";
import { access, service } from "@/lib/db";
import { eventInput, phone, Result, site } from "@/lib/model";
import { pages, reviewOnly } from "@/lib/registry";
import { slug as externalWedding } from "@/app/c/ana-laura-e-joao-victor/details";
import {
  accessLabel,
  contactEmail,
  newPassword,
  userAddress,
  usesUsername,
} from "@/lib/client-login";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
const profile = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  phone: z.union([z.literal("").transform(() => null), phone]),
});
export async function client(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  const method = f.get("method");
  if (method !== "email" && method !== "username")
    return { error: "Escolha a forma de acesso." };
  const direct = method === "username",
    id = f.get("id");
  const address = direct
    ? userAddress.safeParse(f.get("username"))
    : contactEmail.safeParse(f.get("email"));
  if (!address.success)
    return {
      error: direct
        ? "Use um usuário de 3 a 32 caracteres. Comece com letra ou número e use apenas letras sem acento, números, hífen ou sublinhado."
        : "Revise o e-mail de acesso.",
    };
  const password = direct ? String(f.get("password") ?? "") : "";
  if (direct && (!id || password) && !newPassword.safeParse(password).success)
    return { error: "A senha deve ter de 12 a 128 caracteres." };
  const parsed = profile.safeParse({
    name:
      String(f.get("name") ?? "").trim() ||
      (direct ? accessLabel(address.data) : ""),
    phone: f.get("phone") ?? "",
    email: address.data,
  });
  if (!parsed.success) return { error: "Revise o nome e o telefone com DDD." };
  const root = service(),
    data = parsed.data;
  if (!id) {
    const { data: created, error } = direct
      ? await root.auth.admin.createUser({
          email: data.email,
          password,
          email_confirm: true,
        })
      : await root.auth.admin.inviteUserByEmail(data.email, {
          redirectTo: site + "/nova-senha",
        });
    if (error || !created.user)
      return {
        error: direct
          ? error?.code === "email_exists" ||
            error?.code === "user_already_exists"
            ? "Esse usuário já existe. Escolha outro."
            : "Não foi possível cadastrar o cliente. Confira o usuário e os requisitos da senha no Supabase."
          : "Falha ao convidar. Confira se o e-mail já existe e se o envio está configurado.",
      };
    const result = await root
      .from("profiles")
      .insert({ ...data, id: created.user.id });
    if (result.error) {
      // Only compensate for a known failed insert on a newly created account.
      if (direct && result.status >= 400 && result.status < 500) {
        const rollback = await root.auth.admin.deleteUser(created.user.id);
        if (!rollback.error)
          return {
            error: "O perfil não pôde ser salvo. O cadastro foi desfeito.",
          };
      }
      return {
        error: direct
          ? "A conta foi criada, mas o perfil não foi confirmado. Confira o cadastro no Supabase antes de tentar novamente."
          : "Convite enviado, mas o perfil não foi gravado. Confira a conta no Supabase antes de prosseguir.",
      };
    }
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
    if (
      direct !== usesUsername(old.email) ||
      (direct && f.get("originalUsername") !== accessLabel(old.email))
    )
      return { error: "O identificador da conta mudou. Atualize a página." };
    const changedLogin = old.email !== data.email;
    if (changedLogin || password) {
      const result = await root.auth.admin.updateUserById(String(id), {
        ...(changedLogin && { email: data.email, email_confirm: true }),
        ...(password && { password }),
      });
      if (result.error) {
        if (
          direct &&
          ["email_exists", "user_already_exists"].includes(
            result.error.code ?? "",
          )
        )
          return { error: "Esse usuário já existe. Escolha outro." };
        if (changedLogin)
          return {
            error: direct
              ? "Não foi possível alterar o usuário. Confira os dados de acesso."
              : "Não foi possível alterar o e-mail de acesso.",
          };
        return {
          error:
            "Não foi possível redefinir a senha. Escolha outra senha e tente novamente.",
        };
      }
    }
    const result = await root
      .from("profiles")
      .update({ ...data, active: f.has("active") })
      .eq("id", id)
      .eq("email", old.email)
      .select("id")
      .single();
    if (result.error)
      return {
        error: changedLogin
          ? "Acesso alterado, mas o perfil não foi atualizado. Confira a conta no Supabase."
          : password
            ? "Senha alterada, mas houve uma falha ao atualizar o perfil."
            : "Falha ao salvar. Confira o perfil no Supabase.",
      };
  }
  revalidatePath("/admin", "layout");
  return {
    message: id
      ? "Cliente atualizado."
      : direct
        ? "Cliente cadastrado. Vincule o usuário ao evento em Convites e compartilhe o acesso em particular."
        : "Convite de ativação solicitado.",
  };
}
export async function save(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  if (f.get("slug") === externalWedding) {
    // The event schema needs these fields even when Casar.com handles attendance.
    f.set("deadline", f.get("starts_at") ?? "");
    f.set("per_group", "20");
    f.set("capacity", "");
    f.set("whatsapp", "");
    f.delete("accepting");
  }
  const parsed = eventInput.safeParse(Object.fromEntries(f)),
    members = z.array(z.uuid()).safeParse(f.getAll("members"));
  if (!parsed.success || !members.success)
    return {
      error: "Revise os campos, o slug, os limites e o WhatsApp com DDD.",
    };
  const e = parsed.data;
  if (Date.parse(e.deadline) > Date.parse(e.starts_at))
    return { error: "O prazo deve terminar até o início do evento." };
  if (e.status === "active" && reviewOnly(e.slug))
    return {
      error:
        "A abertura em vídeo está pendente. Salve como rascunho para revisar o convite no painel.",
    };
  if (e.status === "active" && !pages.includes(e.slug))
    return {
      error:
        "Página personalizada ausente. Salve como rascunho até que o código esteja pronto.",
    };
  if (e.expires_at) {
    const { error } = await db.from("events").select("expires_at").limit(0);
    if (error)
      return {
        error:
          "Verifique se a migração de expiração foi aplicada antes de definir esta data.",
      };
  }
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
  revalidatePath("/modelos", "layout");
  if (!e.id) redirect("/admin/convites/" + data);
  return { message: "Evento atualizado." };
}
export async function remove(_: Result, f: FormData): Promise<Result> {
  const { db } = await access(true);
  if (f.get("confirmed") !== "yes") return { error: "Confirme a exclusão." };
  const id = z.uuid().safeParse(f.get("id"));
  if (!id.success) return { error: "Convite inválido. Recarregue a lista." };
  const { error } = await db
    .from("events")
    .delete()
    .eq("id", id.data)
    .select()
    .single();
  if (error) return { error: "Não foi possível excluir o evento." };
  revalidatePath("/modelos", "layout");
  revalidatePath("/admin", "layout");
  redirect("/admin/convites");
}
