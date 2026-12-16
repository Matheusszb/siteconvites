import { access } from "@/lib/db";
import { accessLabel, usesUsername } from "@/lib/client-login";
import { changePassword } from "@/app/auth";
import { Form, Password } from "@/app/forms";
export const metadata = { title: "Minha conta" };
export default async function Account() {
  const { p } = await access();
  return (
    <>
      <h1>Minha conta</h1>
      <section className="box stack">
        <h2>{p.name}</h2>
        <p>{accessLabel(p.email)}</p>
        {usesUsername(p.email) ? (
          <Form action={changePassword} label="Alterar senha" finishOnSuccess>
            <Password fresh label="Nova senha (mínimo de 12 caracteres)" />
          </Form>
        ) : (
          <a href="/recuperar-senha">Redefinir senha</a>
        )}
      </section>
    </>
  );
}
