import Brand from "./Brand";
import { Form, Password } from "./forms";
import { authenticate } from "./auth";
import Link from "next/link";
export default function Access({
  mode = "login",
  token,
  type,
}: {
  mode?: string;
  token?: string;
  type?: string;
}) {
  const login = mode === "login",
    fresh = mode === "new";
  return (
    <main className="access ui">
      <section className="box stack">
        <Brand />
        <h1>
          {login
            ? "Área do Cliente"
            : fresh
              ? "Definir senha"
              : "Recuperar senha"}
        </h1>
        {!login && (
          <p>
            {fresh
              ? "Crie uma senha de pelo menos 12 caracteres."
              : "Informe seu e-mail para receber o link de recuperação."}
          </p>
        )}
        <Form
          action={authenticate}
          label={login ? "Entrar" : fresh ? "Salvar senha" : "Enviar link"}
        >
          <input type="hidden" name="mode" value={mode} />
          {fresh ? (
            <>
              <input type="hidden" name="token" value={token || ""} />
              <input type="hidden" name="type" value={type || ""} />
            </>
          ) : (
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Seu e-mail"
              />
            </label>
          )}
          {(login || fresh) && <Password fresh={fresh} />}
        </Form>
        <Link
          className="underline"
          href={login ? "/recuperar-senha" : "/login"}
        >
          {login ? "Recuperar senha" : "Voltar ao login"}
        </Link>
      </section>
    </main>
  );
}
