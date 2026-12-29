"use client";
import { Modal, Phone } from "../forms";
import { useState, useRef, useEffect, useId } from "react";
import { ageInput, group } from "@/lib/model";
import { submit, type Confirmation } from "./submit";
import { LoaderCircle, Minus, Plus, X } from "lucide-react";
import Receipt from "./Receipt";
import s from "./rsvp.module.css";
import Script from "next/script";
type Props = {
  id: string;
  slug: string;
  limit: number;
  manual?: boolean;
  preview?: boolean;
  closed?: boolean;
  wedding?: { seal: string };
  autoOpenWhatsApp?: boolean;
};
type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export function Challenge({ attempt }: { attempt: number }) {
  const el = useRef<HTMLDivElement>(null),
    [loaded, set] = useState(false);
  useEffect(() => {
    if (!loaded || !window.turnstile || !el.current) return;
    const widget = window.turnstile.render(el.current, {
      sitekey: key,
      action: "rsvp",
      size: "flexible",
    });
    return () => window.turnstile?.remove(widget);
  }, [loaded, attempt]);
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => set(true)}
      />
      <div ref={el} />
    </>
  );
}
const guestFields = group.pick({ names: true, tel: true });
const agesInForm = ageInput.array().min(1).max(200);
function Fields({
  manual = false,
  limit,
  id,
  slug,
  preview,
  wedding,
  closed,
  onSaved,
}: Props & { onSaved?: (result: Confirmation) => void }) {
  const jamyle = slug === "jamyle";
  const formRef = useRef<HTMLFormElement>(null);
  const [complete, setComplete] = useState(false);
  const [n, count] = useState(1),
    [invalid, setInvalid] = useState<number | "tel" | null>(null),
    [error, setError] = useState(""),
    [code, setCode] = useState(""),
    [busy, lock] = useState(false),
    [attempt, retry] = useState(0);
  const uid = useRef(""),
    sending = useRef(false);
  const receipt = useRef<HTMLDivElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const errorId = useId();
  function validateGuests(form: HTMLFormElement) {
    const fields = new FormData(form);
    const ages = fields.getAll("age");
    setComplete(
      ages.length === n &&
        agesInForm.safeParse(ages).success &&
        guestFields.safeParse({
          names: fields.getAll("guest"),
          tel: fields.get("phone"),
        }).success,
    );
  }
  useEffect(() => {
    if (jamyle && formRef.current) validateGuests(formRef.current);
  }, [n, jamyle]);
  function clearError() {
    setInvalid(null);
    setError("");
  }
  useEffect(() => {
    if (!error || !alert.current) return;
    const field = alert.current
      .closest("form")
      ?.querySelector<HTMLInputElement>('input[aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    (field ?? alert.current).scrollIntoView({ block: "center" });
  }, [error]);
  useEffect(() => {
    if (code) {
      receipt.current?.focus({ preventScroll: true });
      receipt.current?.closest("dialog")?.scrollTo(0, 0);
    }
  }, [code]);
  if (manual && code)
    return (
      <div className="stack" role="status" ref={receipt} tabIndex={-1}>
        <h3>Presença registrada!</h3>
        <p>
          Código de confirmação
          <br />
          {code}
        </p>
      </div>
    );

  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (sending.current || closed) return;
    const form = ev.currentTarget;
    const f = new FormData(form);
    uid.current ||= crypto.randomUUID();
    const parsed = group.safeParse({
      names: f.getAll("guest"),
      tel: f.get("phone"),
      request_key: uid.current,
    });
    if (!parsed.success) {
      const [field, index] = parsed.error.issues[0].path;
      if (field === "names" && typeof index === "number") {
        setInvalid(index);
        const who = index
          ? "o nome do acompanhante " + index
          : manual
            ? "o nome do responsável"
            : "seu nome";
        return setError(
          "Informe " + who + " com pelo menos duas letras e sem números.",
        );
      }
      if (field === "tel") {
        setInvalid("tel");
        return setError("Informe o telefone com DDD, como (32) 98888-7777.");
      }
      return setError(
        "Não foi possível validar o grupo. Reabra o formulário e tente novamente.",
      );
    }
    setInvalid(null);
    const ages = jamyle
      ? agesInForm.safeParse(f.getAll("age")).data
      : undefined;
    if (jamyle && ages?.length !== n)
      return setError(
        "Informe a idade de todos em anos completos, incluindo as crianças.",
      );
    if (preview)
      return setError("Prévia sem gravação. Nenhuma confirmação foi enviada.");
    const token = String(f.get("cf-turnstile-response") || "");
    if (!manual && !token && process.env.NEXT_PUBLIC_RSVP_BOTID !== "1")
      return setError(
        key
          ? "Conclua a verificação de segurança."
          : "Confirmação indisponível. Consulte os responsáveis.",
      );
    sending.current = true;
    setError("");
    lock(true);
    try {
      const result = await submit({
        ...parsed.data,
        ages,
        manual,
        id,
        slug,
        token,
        website: f.get("website"),
      });
      if ("error" in result) {
        setError(result.error);
      } else {
        if (manual) setCode(result.code);
        else if (form.closest("dialog")?.open) onSaved?.(result);
        return;
      }
    } catch {
      setError("Falha de conexão. Tente novamente com os mesmos dados.");
    }
    sending.current = false;
    lock(false);
    retry((x) => x + 1);
  }
  const warning = error && (
    <p
      role="alert"
      id={errorId}
      ref={alert}
      className={invalid !== null ? s.fieldError : undefined}
    >
      {error}
    </p>
  );
  return (
    <form
      method="post"
      className="stack"
      noValidate
      onSubmit={send}
      ref={formRef}
      onInput={(ev) => {
        clearError();
        if (jamyle) validateGuests(ev.currentTarget);
      }}
    >
      <fieldset disabled={busy} className="stack">
        <legend>
          {manual
            ? "Quantas pessoas deseja adicionar?"
            : wedding
              ? "Quantas pessoas irão comparecer ao casamento, incluindo você?"
              : "Quantas pessoas irão comparecer ao evento, incluindo você?"}
        </legend>
        {jamyle && (
          <small>
            Inclua as crianças na contagem. Para bebês com menos de um ano,
            informe 0.
          </small>
        )}
        <div className="step">
          <button
            type="button"
            aria-label="Diminuir"
            disabled={n <= 1}
            onClick={() => {
              clearError();
              count(n - 1);
            }}
          >
            <Minus />
          </button>
          <output>{n}</output>
          <button
            type="button"
            aria-label="Aumentar"
            disabled={n >= limit}
            onClick={() => {
              clearError();
              count(n + 1);
            }}
          >
            <Plus />
          </button>
        </div>
        {Array.from({ length: n }, (_, i) => (
          <div key={i}>
            <label>
              {i
                ? "Nome completo do acompanhante " + i
                : manual
                  ? "Nome completo do responsável"
                  : "Seu nome completo"}
              <input
                name="guest"
                autoComplete={i || manual ? "off" : "name"}
                aria-invalid={invalid === i || undefined}
                aria-describedby={invalid === i ? errorId : undefined}
                required
                minLength={2}
                maxLength={120}
              />
            </label>
            {jamyle && (
              <label>
                {i
                  ? "Idade do acompanhante " + i
                  : manual
                    ? "Idade do responsável"
                    : "Sua idade"}{" "}
                (anos)
                <input
                  name="age"
                  inputMode="numeric"
                  type="text"
                  placeholder="Anos completos"
                  pattern="[0-9]+"
                  required
                  autoComplete="off"
                />
                <small className={s.ageWarning}>
                  Informe uma idade inteira a partir de 0.
                </small>
              </label>
            )}
            {invalid === i && warning}
          </div>
        ))}
        <div>
          <Phone
            label={
              manual
                ? "Telefone do grupo"
                : "Seu telefone / WhatsApp" + (n > 1 ? " (um por grupo)" : "")
            }
            errorId={invalid === "tel" ? errorId : undefined}
          />
          {invalid === "tel" && warning}
        </div>
        <input name="website" hidden autoComplete="off" tabIndex={-1} />
        {!manual && (
          <small>
            Os dados serão disponibilizados aos responsáveis pelo{" "}
            {wedding ? "casamento" : "evento"} para organização da lista de
            convidados.
          </small>
        )}
        {!manual && !preview && key && <Challenge attempt={attempt} />}
        {invalid === null && warning}
        {closed && (
          <p role="status">
            O período de confirmação de presença foi encerrado.
          </p>
        )}
        <button
          className={manual ? "btn" : "btn " + s.submit}
          disabled={busy || closed || (jamyle && !complete)}
          aria-busy={busy}
          aria-live="polite"
        >
          {busy ? (
            <>
              <LoaderCircle aria-hidden className="animate-spin" size={18} />
              {manual ? "Registrando…" : "Confirmando presença..."}
            </>
          ) : manual ? (
            "Adicionar à lista"
          ) : wedding ? (
            "Confirmar minha presença"
          ) : (
            "Confirmar"
          )}
        </button>
      </fieldset>
    </form>
  );
}
function InvitationRSVP(props: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [confirmation, save] = useState<Confirmation>();
  const [revealed, reveal] = useState(false);

  useEffect(() => {
    const button = trigger.current;
    if (!button || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      button.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(button);
    return () => observer.disconnect();
  }, [props.closed]);

  useEffect(() => {
    if (!confirmation) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal(true);
      return;
    }
    // Keep the form mounted and locked until its exit finishes.
    const timer = setTimeout(() => reveal(true), 210);
    return () => clearTimeout(timer);
  }, [confirmation]);

  function close() {
    dialog.current?.close();
  }
  return (
    <>
      {!props.closed && (
        <button
          type="button"
          className={s.trigger}
          ref={trigger}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(ev) => {
            const panel = dialog.current!;
            panel.style.setProperty(
              "--button-color",
              getComputedStyle(ev.currentTarget.firstElementChild!)
                .backgroundColor,
            );
            setOpen(true);
            panel.showModal();
            panel.scrollTop = 0;
          }}
        >
          <span className={"btn " + s.face}>
            <span className={s.sheen} aria-hidden />
            Confirmar Presença
          </span>
        </button>
      )}
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-label={revealed ? "Presença confirmada!" : "Confirmar Presença"}
        data-phase={revealed ? "success" : confirmation ? "leaving" : "form"}
        onClose={() => {
          setOpen(false);
          save(undefined);
          reveal(false);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        {revealed && confirmation ? (
          <Receipt
            result={confirmation}
            seal={props.wedding?.seal}
            close={close}
          />
        ) : (
          <>
            <button
              type="button"
              className="close"
              aria-label="Fechar"
              onClick={close}
            >
              <X />
            </button>
            <h2>Confirmar Presença</h2>
            {open && (
              <Fields
                {...props}
                onSaved={(result) => {
                  save(result);
                  if (result.url && props.autoOpenWhatsApp !== false)
                    window.open(result.url, "_blank", "noopener,noreferrer");
                }}
              />
            )}
          </>
        )}
      </dialog>
    </>
  );
}

export default function RSVP(props: Props) {
  if (props.manual)
    return (
      <Modal title="Adicionar convidados" hideTrigger={props.closed}>
        <Fields {...props} />
      </Modal>
    );
  return <InvitationRSVP {...props} />;
}
