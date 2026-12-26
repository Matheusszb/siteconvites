"use client";
import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Minus, Plus, Send } from "lucide-react";
import { accepting, mask } from "@/lib/model";
import { luciliaResponse } from "@/lib/lucilia-response";
import { submit } from "@/app/invitation/submit";
import { Challenge } from "@/app/invitation/RSVP";
import { wedding, type InvitationData } from "./details";
import {
  gifts,
  giftGroups,
  giftChoices,
  giftMoney,
  type GiftChoice,
} from "@/lib/lucilia-gifts";
import s from "./wedding.module.css";
export default function Response({
  data,
  preview,
  giftChoice,
  giftId,
  onGiftChange,
}: {
  data: InvitationData;
  preview: boolean;
  giftChoice: GiftChoice;
  giftId: string;
  onGiftChange: (choice: GiftChoice, id: string) => void;
}) {
  const [attendance, setAttendance] = useState(""),
    [adults, setAdults] = useState(1),
    [children, setChildren] = useState(0);
  const [phone, setPhone] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [attempt, retry] = useState(0);
  const [saved, setSaved] = useState<{
    name: string;
    attendance: boolean;
    code: string;
    url?: string;
  } | null>(null);
  const alert = useRef<HTMLParagraphElement>(null),
    success = useRef<HTMLDivElement>(null),
    lock = useRef(false),
    key = useRef("");
  const closed = !preview && !accepting(data);
  const limit = data.per_group;
  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);
  useEffect(() => {
    if (saved) success.current?.focus();
  }, [saved]);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || closed) return;
    const f = new FormData(e.currentTarget);
    key.current ||= crypto.randomUUID();
    if (!attendance) return setError("Selecione se você poderá comparecer.");
    const parsed = luciliaResponse.safeParse({
      names: f.getAll("guest"),
      tel: f.get("phone"),
      request_key: key.current,
      attendance: attendance === "yes",
      message: f.get("message"),
      giftChoice,
      giftId,
      categories:
        attendance === "yes"
          ? [...Array(adults).fill("adult"), ...Array(children).fill("child")]
          : ["adult"],
    });
    if (!parsed.success) {
      const field = parsed.error.issues[0].path[0];
      return setError(
        field === "tel"
          ? "Informe um WhatsApp válido com DDD."
          : field === "message"
            ? "Reduza a mensagem para incluir também a informação do presente (limite total de 1.000 caracteres)."
            : field === "giftId" || field === "giftChoice"
              ? "Escolha um presente da lista ou selecione “Vou escolher depois”."
              : "Informe o nome de cada convidado, com pelo menos duas letras e sem números.",
      );
    }
    if (preview)
      return setError(
        "Esta é uma prévia para revisão. Nenhuma confirmação foi enviada.",
      );
    const token = String(f.get("cf-turnstile-response") || "");
    if (!token && process.env.NEXT_PUBLIC_RSVP_BOTID !== "1")
      return setError(
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
          ? "Conclua a verificação de segurança."
          : "Confirmação temporariamente indisponível. Tente novamente mais tarde.",
      );
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await submit({
        ...parsed.data,
        manual: false,
        id: data.id,
        slug: wedding.slug,
        token,
        website: f.get("website"),
      });
      if ("error" in result) setError(result.error);
      else
        setSaved({
          name: parsed.data.names[0],
          attendance: parsed.data.attendance,
          code: result.code,
          url: result.url,
        });
    } catch {
      setError(
        "Não foi possível concluir o envio. Tente novamente; seus dados continuam no formulário.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
      retry((i) => i + 1);
    }
  }
  const stepper = (
    title: string,
    n: number,
    change: (n: number) => void,
    min: number,
  ) => (
    <div className={s.stepper}>
      <span>{title}</span>
      <div>
        <button
          type="button"
          aria-label={`Remover ${title === "Adultos" ? "adulto" : "criança"}`}
          disabled={n <= min || busy}
          onClick={() => change(n - 1)}
        >
          <Minus size={16} />
        </button>
        <output
          aria-live="polite"
          aria-label={`Quantidade de ${title.toLowerCase()}`}
        >
          {n}
        </output>
        <button
          type="button"
          aria-label={`Adicionar ${title === "Adultos" ? "adulto" : "criança"}`}
          disabled={adults + children >= limit || busy}
          onClick={() => change(n + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
  if (saved)
    return (
      <div className={s.success} ref={success} tabIndex={-1} role="status">
        <Check size={36} />
        <h3>
          {saved.name.split(" ")[0]},{" "}
          {saved.attendance ? "esperamos por você!" : "recebemos seu carinho!"}
        </h3>
        <p>
          {saved.attendance
            ? "Sua presença e a de seu grupo foram registradas. Será uma alegria celebrar com vocês."
            : "Agradecemos por nos avisar. Você faz parte da nossa história e receberá todo o nosso carinho."}
        </p>
        <p>
          Código de confirmação: <strong>{saved.code}</strong>
        </p>
        {saved.url && (
          <a
            className={s.primary}
            href={saved.url}
            target="_blank"
            rel="noreferrer"
          >
            <Send size={16} />
            Enviar resumo pelo WhatsApp
          </a>
        )}
        <a href="#presentes">Presentear os noivos</a>
      </div>
    );
  return (
    <form className={s.form} onSubmit={send}>
      {preview && (
        <p className={s.previewNote}>
          Prévia para revisão · os dados não serão enviados.
        </p>
      )}
      {closed ? (
        <p role="status">
          As confirmações de presença não estão abertas no momento. Será sempre
          uma alegria receber o seu carinho.
        </p>
      ) : (
        <>
          <fieldset disabled={busy}>
            <label htmlFor="lp-name">
              Nome completo do responsável <span>*</span>
            </label>
            <input
              id="lp-name"
              name="guest"
              autoComplete="name"
              required
              maxLength={120}
            />
            <label htmlFor="lp-phone">
              WhatsApp com DDD <span>*</span>
            </label>
            <input
              id="lp-phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              required
              value={phone}
              onChange={(e) => setPhone(mask(e.target.value))}
              maxLength={24}
              placeholder="(00) 00000-0000"
            />
            <fieldset className={s.attendance}>
              <legend>
                Você poderá comparecer? <span>*</span>
              </legend>
              <label>
                <input
                  type="radio"
                  name="attendance"
                  value="yes"
                  checked={attendance === "yes"}
                  onChange={() => setAttendance("yes")}
                />
                Sim, com alegria!
              </label>
              <label>
                <input
                  type="radio"
                  name="attendance"
                  value="no"
                  checked={attendance === "no"}
                  onChange={() => setAttendance("no")}
                />
                Não poderei ir
              </label>
            </fieldset>
            {attendance === "yes" && (
              <>
                <p className={s.fieldHint}>
                  Inclua o responsável na quantidade de adultos.
                </p>
                <div className={s.steppers}>
                  {stepper("Adultos", adults, setAdults, 1)}
                  {stepper("Crianças até 10 anos", children, setChildren, 0)}
                </div>
                {Array.from({ length: adults - 1 }, (_, i) => (
                  <label key={`a${i}`}>
                    Nome do adulto {i + 2} <span>*</span>
                    <input name="guest" required maxLength={120} />
                  </label>
                ))}
                {Array.from({ length: children }, (_, i) => (
                  <label key={`c${i}`}>
                    Nome da criança {i + 1} <span>*</span>
                    <input name="guest" required maxLength={120} />
                  </label>
                ))}
                <p className={s.total} aria-live="polite">
                  Seu grupo:{" "}
                  <strong>
                    {adults + children}{" "}
                    {adults + children === 1 ? "pessoa" : "pessoas"}
                  </strong>{" "}
                  · {adults} {adults === 1 ? "adulto" : "adultos"}
                  {children > 0
                    ? ` e ${children} ${children === 1 ? "criança" : "crianças"}`
                    : ""}
                </p>
              </>
            )}
            <label htmlFor="lp-gift-choice">
              Sobre o presente <small>(opcional)</small>
            </label>
            <select
              id="lp-gift-choice"
              name="giftChoice"
              value={giftChoice}
              onChange={(event) => {
                const choice = event.target.value as GiftChoice;
                onGiftChange(
                  choice,
                  choice === "planned" || choice === "given" ? giftId : "",
                );
              }}
            >
              {Object.entries(giftChoices)
                .filter(([value]) => value !== "none")
                .map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
            </select>
            {(giftChoice === "planned" || giftChoice === "given") && (
              <>
                <label htmlFor="lp-gift">Qual presente?</label>
                <select
                  id="lp-gift"
                  name="giftId"
                  required
                  value={giftId}
                  onChange={(event) =>
                    onGiftChange(giftChoice, event.target.value)
                  }
                >
                  <option value="">Selecione um presente</option>
                  {giftGroups.map((group) => (
                    <optgroup key={group.name} label={group.name}>
                      {gifts
                        .filter((gift) => gift.category === group.name)
                        .map((gift) => (
                          <option key={gift.id} value={gift.id}>
                            {gift.name} — {giftMoney(gift.value)}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </>
            )}
            <p className={s.fieldHint}>
              Sua presença é o mais importante. Esta informação é opcional e não
              confirma um pagamento.
            </p>
            <label htmlFor="lp-message">
              Uma mensagem aos noivos <small>(opcional)</small>
            </label>
            <textarea
              id="lp-message"
              name="message"
              rows={3}
              maxLength={1000}
              placeholder="Deixe aqui o seu carinho…"
            />
            <div className={s.honeypot} aria-hidden="true">
              <label>
                Deixe este campo vazio
                <input name="website" autoComplete="off" tabIndex={-1} />
              </label>
            </div>
            {!preview && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
              <Challenge attempt={attempt} />
            )}
            <p className={s.privacy}>
              Seus dados serão usados pelos responsáveis apenas para organizar o
              casamento e entrar em contato sobre o evento.
            </p>
            <button className={s.primary} type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className={s.spin} size={17} />
                  Enviando…
                </>
              ) : (
                <>
                  {attendance === "no"
                    ? "Enviar minha resposta"
                    : "Confirmar presença"}
                  <Send size={16} />
                </>
              )}
            </button>
          </fieldset>
        </>
      )}
      {error && (
        <p className={s.formError} tabIndex={-1} ref={alert} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
