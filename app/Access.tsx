import Brand from "./Brand";
import { Form, Password } from "./forms";
import { authenticate } from "./auth";
import Link from "next/link";
export default function Access({
  sessionMissing = false,
  mode = "login",
  token,
  type,
}: {
  sessionMissing?: boolean;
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
              : "Se você entra com usuário, peça à MTS Arts para redefinir a senha. Se entra com e-mail, informe o endereço abaixo."}
          </p>
        )}
        {sessionMissing && (
          <p role="alert">
            A sessão não foi mantida. Permita cookies neste navegador ou abra o
            link no Safari ou Chrome e entre novamente.
          </p>
        )}
        <Form
          login={login}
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
              {login ? "Usuário ou e-mail" : "E-mail"}
              <input
                name="email"
                type={login ? "text" : "email"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete={login ? "username" : "email"}
                required
                placeholder={login ? "Seu usuário ou e-mail" : "Seu e-mail"}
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
