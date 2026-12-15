"use client";
import { Modal, Phone } from "../forms";
import { useState, useRef, useEffect } from "react";
import { group, Result } from "@/lib/model";
import { submit } from "./submit";
import { LoaderCircle, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Script from "next/script";
type Props = {
  id: string;
  slug: string;
  limit: number;
  manual?: boolean;
  preview?: boolean;
  closed?: boolean;
  wedding?: { seal: string };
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
function Challenge({ attempt }: { attempt: number }) {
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
function Fields({
  manual = false,
  limit,
  id,
  slug,
  preview,
  wedding,
  closed,
}: Props) {
  const [n, count] = useState(1),
    [names, set] = useState<string[]>([]),
    [state, report] = useState<Result>({}),
    [busy, lock] = useState(false),
    [attempt, retry] = useState(0);
  const uid = useRef(""),
    sending = useRef(false);
  const receipt = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.code) {
      receipt.current?.focus({ preventScroll: true });
      receipt.current?.closest("dialog")?.scrollTo(0, 0);
    }
  }, [state.code]);
  if (state.code)
    return (
      <div
        className="stack"
        role="status"
        ref={receipt}
        tabIndex={-1}
        data-receipt
      >
        {wedding ? (
          <>
            <Image
              unoptimized
              src={wedding.seal}
              width={86}
              height={115}
              alt="V & T"
            />
            <h3>Presença confirmada com sucesso!</h3>
            <p>
              Estamos muito felizes em compartilhar esse momento especial com
              você!
            </p>
            <strong>Quantidade de pessoas: {state.names?.length}</strong>
            <ol>
              {state.names?.map((name, index) => (
                <li key={index}>{name}</li>
              ))}
            </ol>
          </>
        ) : (
          <h3>Presença registrada!</h3>
        )}
        <p>
          Código de confirmação
          <br />
          {state.code}
        </p>
        {state.url && (
          <>
            <p>
              Para enviar a mensagem, toque em Enviar no WhatsApp. Sua presença
              já está registrada.
            </p>
            <a
              className="btn"
              href={state.url}
              target="_blank"
              rel="noreferrer"
            >
              {wedding
                ? "Enviar confirmação pelo WhatsApp"
                : "Continuar no WhatsApp"}
            </a>
          </>
        )}
      </div>
    );
  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (sending.current || closed) return;
    const f = new FormData(ev.currentTarget);
    uid.current ||= crypto.randomUUID();
    const parsed = group.safeParse({
      names: Array.from({ length: n }, (_, i) => names[i] || ""),
      tel: f.get("phone"),
      request_key: uid.current,
    });
    if (!parsed.success)
      return report({
        error:
          "Preencha todos os nomes e um telefone brasileiro válido com DDD.",
      });
    if (preview)
      return report({
        error: "Prévia sem gravação. Nenhuma confirmação foi enviada.",
      });
    const token = String(f.get("cf-turnstile-response") || "");
    if (!manual && !token)
      return report({
        error: key
          ? "Conclua a verificação de segurança."
          : "Confirmação indisponível. Consulte os responsáveis.",
      });
    sending.current = true;
    lock(true);
    try {
      const payload = parsed.data;
      if (!manual) {
        const hash = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(
            JSON.stringify([id, payload.names, payload.tel]),
          ),
        );
        const k = "mts-" + Array.from(new Uint8Array(hash)).join("-");
        try {
          payload.request_key = sessionStorage.getItem(k) || uid.current;
          sessionStorage.setItem(k, payload.request_key);
        } catch {}
      }
      const result = await submit({
        ...payload,
        manual,
        id,
        slug,
        token,
        website: f.get("website"),
      });
      report(result);
      if (result.url) window.open(result.url, "_blank", "noopener,noreferrer");
    } catch {
      report({
        error: "Falha de conexão. Tente novamente com os mesmos dados.",
      });
    } finally {
      sending.current = false;
      lock(false);
      retry((x) => x + 1);
    }
  }
  return (
    <form method="post" className="stack" onSubmit={send}>
      <fieldset disabled={busy} className="stack">
        <legend>
          {manual
            ? "Quantas pessoas deseja adicionar?"
            : wedding
              ? "Quantas pessoas irão comparecer ao casamento, incluindo você?"
              : "Quantas pessoas irão comparecer ao evento, incluindo você?"}
        </legend>
        <div className="step">
          <button
            type="button"
            aria-label="Diminuir"
            disabled={n <= 1}
            onClick={() => count(n - 1)}
          >
            <Minus />
          </button>
          <output>{n}</output>
          <button
            type="button"
            aria-label="Aumentar"
            disabled={n >= limit}
            onClick={() => count(n + 1)}
          >
            <Plus />
          </button>
        </div>
        {Array.from({ length: n }, (_, i) => (
          <label key={i}>
            {i
              ? "Nome completo do acompanhante " + i
              : manual
                ? "Nome completo do responsável"
                : "Seu nome completo"}
            <input
              required
              minLength={2}
              maxLength={120}
              value={names[i] || ""}
              onChange={(e) => {
                const next = [...names];
                next[i] = e.target.value;
                set(next);
              }}
            />
          </label>
        ))}
        <Phone
          label={manual ? "Telefone do grupo" : "Seu telefone / WhatsApp"}
        />
        <input name="website" hidden autoComplete="off" tabIndex={-1} />
        {!manual && (
          <small>
            Os dados serão disponibilizados aos responsáveis pelo{" "}
            {wedding ? "casamento" : "evento"} para organização da lista de
            convidados.
          </small>
        )}
        {!manual && !preview && key && <Challenge attempt={attempt} />}
        {state.error && <p role="alert">{state.error}</p>}
        {closed && (
          <p role="status">
            O período de confirmação de presença foi encerrado.
          </p>
        )}
        <button className="btn" disabled={closed} aria-busy={busy}>
          {busy ? (
            <>
              <LoaderCircle aria-hidden className="animate-spin" size={18} />
              Registrando…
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
export default function RSVP(props: Props) {
  return (
    <Modal
      hideTrigger={props.closed}
      title={props.manual ? "Adicionar convidados" : "Confirmar Presença"}
    >
      <Fields {...props} />
    </Modal>
  );
}
