"use server";
import { access, identity, ready, session } from "@/lib/db";
import { contactEmail, loginAddress, newPassword } from "@/lib/client-login";
import { site, Result } from "@/lib/model";
import { redirect } from "next/navigation";
export async function authenticate(_: Result, f: FormData): Promise<Result> {
  if (!ready)
    return {
      error:
        "O acesso ainda não foi configurado. Configure o Supabase para continuar.",
    };
  const db = await session(),
    mode = f.get("mode"),
    password = String(f.get("password") || "");
  if (mode === "new") {
    if (
      !newPassword.safeParse(password).success ||
      password !== f.get("confirm")
    )
      return { error: "Use de 12 a 128 caracteres e repita a mesma senha." };
    const token = f.get("token"),
      type = f.get("type");
    if (
      typeof token !== "string" ||
      !token ||
      (type !== "invite" && type !== "recovery")
    )
      return { error: "Link inválido. Solicite outro e-mail." };
    const { error } = await db.auth.verifyOtp({ token_hash: token, type });
    if (error)
      return {
        error: "Link inválido ou expirado. Solicite a recuperação de senha.",
      };
    const change = await db.auth.updateUser({ password });
    if (change.error) {
      await db.auth.signOut({ scope: "local" });
      return {
        error:
          "Não foi possível definir a senha. Solicite outro link e escolha uma senha diferente.",
      };
    }
  } else {
    const email = (mode === "recover" ? contactEmail : loginAddress).safeParse(
      f.get("email"),
    );
    if (!email.success)
      return {
        error:
          mode === "recover"
            ? "Revise o e-mail."
            : "Confira o usuário ou e-mail e a senha.",
      };
    if (mode === "recover") {
      const r = await db.auth.resetPasswordForEmail(email.data, {
        redirectTo: site + "/nova-senha",
      });
      if (r.error && (r.error.status ?? 500) >= 500)
        return {
          error: "O envio está indisponível. Tente novamente mais tarde.",
        };
      if (r.error && r.error.status === 429)
        return { error: "Aguarde antes de tentar novamente." };
      return {
        message:
          "Se houver uma conta com esse e-mail, você receberá as instruções para redefinir a senha.",
      };
    }
    const { error } = await db.auth.signInWithPassword({
      email: email.data,
      password,
    });
    if (error)
      return {
        error:
          "Não foi possível entrar. Confira o usuário ou e-mail e a senha.",
      };
  }
  const ctx = await identity();
  if (!ctx) {
    await db.auth.signOut({ scope: "local" });
    return { error: "Acesso indisponível. Entre em contato com a MTS Arts." };
  }
  redirect(ctx.admin ? "/admin" : "/painel");
}
export async function changePassword(_: Result, f: FormData): Promise<Result> {
  const { db } = await access();
  const password = newPassword.safeParse(f.get("password"));
  if (!password.success || password.data !== f.get("confirm"))
    return { error: "Use pelo menos 12 caracteres e repita a mesma senha." };
  const { error } = await db.auth.updateUser({ password: password.data });
  if (error)
    return {
      error:
        "Não foi possível trocar a senha. Entre novamente e escolha outra senha.",
    };
  return { message: "Senha alterada." };
}
export async function logout() {
  const db = await session();
  await db.auth.signOut({ scope: "local" });
  redirect("/login");
}
