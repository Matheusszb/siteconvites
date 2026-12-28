"use client";
import { startTransition, useActionState, useState, useRef } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { mask, Result } from "@/lib/model";
export function Form({
  action,
  label,
  children,
  warning,
  login = false,
  finishOnSuccess = false,
}: {
  action: (old: Result, f: FormData) => Promise<Result>;
  label: string;
  children?: React.ReactNode;
  warning?: string;
  login?: boolean;
  finishOnSuccess?: boolean;
}) {
  async function signIn(old: Result, data: FormData): Promise<Result> {
    try {
      const result = await action(old, data);
      // A full navigation checks the cookie sent back by this device.
      if (result.url) window.location.replace(result.url);
      return result;
    } catch {
      console.warn("[login]", { stage: "transport" });
      return {
        error:
          "Falha de conexão. Confira sua internet e tente entrar novamente.",
      };
    }
  }
  const [state, submit, busy] = useActionState(login ? signIn : action, {});
  if (finishOnSuccess && state.message)
    return <p role="status">{state.message}</p>;
  return (
    <form
      className="stack"
      action={warning ? undefined : submit}
      method={warning ? "post" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || (warning && !confirm(warning))) return;
        const f = new FormData(e.currentTarget);
        if (warning) f.set("confirmed", "yes");
        startTransition(() => submit(f));
      }}
    >
      {children}
      <button className={warning ? "btn danger" : "btn"} disabled={busy}>
        {busy ? "Aguarde…" : label}
      </button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
    </form>
  );
}
export function Modal({
  title,
  button,
  triggerClass = "btn",
  hideTrigger,
  children,
}: {
  title: string;
  button?: React.ReactNode;
  triggerClass?: string;
  hideTrigger?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [show, set] = useState(false);
  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={show}
          className={triggerClass}
          onClick={() => {
            set(true);
            ref.current?.showModal();
          }}
        >
          {button || title}
        </button>
      )}
      <dialog aria-label={title} ref={ref} onClose={() => set(false)}>
        <button
          type="button"
          className="close"
          aria-label="Fechar"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <h2>{title}</h2>
        {show && children}
      </dialog>
    </>
  );
}
export function Phone({
  value = "",
  label = "Telefone",
  field = "phone",
  optional = false,
  errorId = "",
}) {
  const [v, set] = useState(mask(value || ""));
  return (
    <label>
      {label}
      <input
        type="tel"
        name={field}
        autoComplete="tel-national"
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId || undefined}
        placeholder="(11) 99999-9999"
        required={!optional}
        value={v}
        onChange={(e) => set(mask(e.target.value))}
      />
    </label>
  );
}
export function Password({
  fresh = false,
  repeat = fresh,
  optional = false,
  label = "Senha",
}: {
  fresh?: boolean;
  repeat?: boolean;
  optional?: boolean;
  label?: string;
}) {
  const [show, set] = useState(false);
  return (
    <>
      <label>
        {label}
        <span className="pass">
          <input
            name="password"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            type={show ? "text" : "password"}
            required={!optional}
            maxLength={fresh ? 128 : undefined}
            minLength={fresh ? 12 : 1}
            autoComplete={fresh ? "new-password" : "current-password"}
          />
          <button
            type="button"
            aria-label={show ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </span>
      </label>
      {repeat && (
        <label>
          Repita a senha
          <input
            type="password"
            name="confirm"
            autoComplete="new-password"
            required
            minLength={12}
          />
        </label>
      )}
    </>
  );
}
