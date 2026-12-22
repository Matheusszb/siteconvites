"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  MapPin,
  Music2,
  Pause,
  Plus,
  Minus,
  X,
  ZoomIn,
  Send,
} from "lucide-react";
import { group, accepting } from "@/lib/model";
import { weddingAnswers } from "@/lib/wedding-response";
import { submit } from "@/app/invitation/submit";
import { Challenge } from "@/app/invitation/RSVP";
import {
  wedding,
  asset,
  maps,
  gifts,
  type Gift,
  type InvitationData,
} from "./details";
import s from "./wedding.module.css";

function Ornament({ light = false }: { light?: boolean }) {
  return (
    <div aria-hidden="true" className={`${s.ornament} ${light ? s.light : ""}`}>
      <span />
      <svg viewBox="0 0 60 26">
        <path d="M30 22C30 9 20 4 16 9s4 13 14 5c10 8 18 0 14-5S30 9 30 22ZM30 3l4 5-4 5-4-5 4-5ZM7 13h7m32 0h7" />
      </svg>
      <span />
    </div>
  );
}

function Countdown({ at }: { at: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const update = () =>
      setRemaining(
        Math.max(0, Math.floor((Date.parse(at) - Date.now()) / 1000)),
      );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [at]);
  const numbers =
    remaining === null
      ? [null, null, null, null]
      : [
          Math.floor(remaining / 86400),
          Math.floor(remaining / 3600) % 24,
          Math.floor(remaining / 60) % 60,
          remaining % 60,
        ];
  return (
    <div
      className={s.countdown}
      role="timer"
      aria-live="off"
      aria-label={`Contagem regressiva para ${wedding.dateLabel}, às 16h, horário de Teresina`}
    >
      {numbers.map((value, i) => (
        <div key={i}>
          <strong>
            {value === null ? "—" : String(value).padStart(2, "0")}
          </strong>
          <span>{["dias", "horas", "minutos", "segundos"][i]}</span>
        </div>
      ))}
      {remaining === 0 && <p className={s.today}>Chegou o nosso grande dia!</p>}
    </div>
  );
}

function CopyPix({ gift }: { gift: Gift }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 3500);
    return () => clearTimeout(timer);
  }, [state]);
  useEffect(() => {
    if (state === "manual") {
      field.current?.focus();
      field.current?.select();
    }
  }, [state]);
  return (
    <>
      <button
        className={s.pixCopy}
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(gift.code);
            setState("copied");
          } catch {
            setState("manual");
          }
        }}
      >
        {state === "copied" ? (
          <Check aria-hidden="true" />
        ) : (
          <Copy aria-hidden="true" />
        )}
        <span aria-live="polite">
          {state === "copied" ? "Código Pix copiado!" : "Copiar código Pix"}
        </span>
      </button>
      {state === "manual" && (
        <label className={s.manualCopy}>
          Selecione e copie o código Pix
          <textarea ref={field} readOnly value={gift.code} rows={4} />
        </label>
      )}
    </>
  );
}

function Gifts() {
  const [selected, select] = useState<Gift | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!selected) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [selected]);
  return (
    <>
      <div className={s.gifts}>
        {gifts.map((gift) => (
          <article key={gift.id} className={s.gift} data-metal={gift.id}>
            <span className={s.giftNumber} aria-hidden="true">
              {gift.id === "bronze" ? "I" : gift.id === "prata" ? "II" : "III"}
            </span>
            <h3>{gift.title}</h3>
            <p className={s.giftAmount}>{gift.amount}</p>
            <button
              className={s.qrPreview}
              type="button"
              onClick={(event) => {
                trigger.current = event.currentTarget;
                select(gift);
              }}
              aria-label={`Ampliar QR Code ${gift.title}`}
            >
              <img
                src={asset(`pix-${gift.id}.jpg`)}
                width={720}
                height={
                  gift.id === "prata" ? 569 : gift.id === "ouro" ? 564 : 565
                }
                loading="lazy"
                alt={`QR Code Pix original — ${gift.title}`}
              />
              <span>
                <ZoomIn size={14} aria-hidden="true" /> Ampliar QR Code
              </span>
            </button>
            <CopyPix gift={gift} />
          </article>
        ))}
      </div>
      <p className={s.recipient}>
        Pix em nome de <strong>{wedding.recipient}</strong>.<br />
        Confira o destinatário e o valor no aplicativo do seu banco.
      </p>
      <dialog
        className={s.qrDialog}
        ref={dialog}
        onClose={() => {
          select(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(ev) => {
          if (ev.target === ev.currentTarget) dialog.current?.close();
        }}
        aria-labelledby="pix-title"
      >
        {selected && (
          <>
            <button
              type="button"
              className={s.dialogClose}
              aria-label="Fechar QR Code"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <h2 id="pix-title">Um presente {selected.title.toLowerCase()}</h2>
            <p>{selected.amount}</p>
            <img
              src={asset(`pix-${selected.id}.jpg`)}
              width={720}
              height={569}
              alt={`QR Code Pix ${selected.title} ampliado`}
            />
            <p className={s.recipient}>{wedding.recipient}</p>
            <CopyPix key={selected.id} gift={selected} />
          </>
        )}
      </dialog>
    </>
  );
}

function Response({
  data,
  preview,
}: {
  data: InvitationData;
  preview: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded)
      region.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [expanded]);
  return (
    <>
      {!expanded && (
        <div className={s.responsePrompt}>
          <button
            className={s.button}
            type="button"
            aria-expanded={expanded}
            aria-controls="rsvp-form"
            onClick={() => setExpanded(true)}
          >
            Confirmar presença <Send size={15} aria-hidden="true" />
          </button>
        </div>
      )}
      <div id="rsvp-form" ref={region} hidden={!expanded}>
        {expanded && <ResponseForm data={data} preview={preview} />}
      </div>
    </>
  );
}

function ResponseForm({
  data,
  preview,
}: {
  data: InvitationData;
  preview: boolean;
}) {
  const [companions, setCompanions] = useState(0);
  const [attendance, setAttendance] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState<{
    url?: string;
    attendance: boolean;
  } | null>(null);
  const [closed, setClosed] = useState(false);
  const feedback = useRef<HTMLParagraphElement>(null);
  const sending = useRef(false);
  const requestKey = useRef("");
  const success = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (preview) return;
    const update = () => setClosed(!accepting(data));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [data, preview]);
  useEffect(() => {
    if (error) feedback.current?.focus({ preventScroll: true });
  }, [error]);
  useEffect(() => {
    if (saved) success.current?.focus({ preventScroll: true });
  }, [saved]);

  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (sending.current || closed) return;
    const f = new FormData(ev.currentTarget);
    requestKey.current ||= crypto.randomUUID();
    const parsed = group.extend(weddingAnswers.shape).safeParse({
      names: f.getAll("guest"),
      tel: f.get("phone"),
      request_key: requestKey.current,
      attendance: attendance === "yes",
      message: f.get("message"),
    });
    if (!attendance) return setError("Selecione se você poderá comparecer.");
    if (!parsed.success) {
      const key = parsed.error.issues[0].path[0];
      return setError(
        key === "tel"
          ? "Informe um telefone válido com DDD."
          : key === "message"
            ? "Sua mensagem pode ter até 1.000 caracteres."
            : "Confira os nomes: use pelo menos duas letras e não inclua números.",
      );
    }
    if (preview)
      return setError("Prévia sem gravação. Nenhuma confirmação foi enviada.");
    setError("");
    setBusy(true);
    sending.current = true;
    // Reserve a tab within the gesture so WhatsApp also works on iOS.
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    try {
      const result = await submit({
        ...parsed.data,
        id: data.id,
        slug: wedding.slug,
        manual: false,
        token: String(f.get("cf-turnstile-response") || ""),
        website: f.get("website"),
      });
      if ("error" in result) {
        popup?.close();
        setError(result.error);
      } else {
        setSaved({ url: result.url, attendance: parsed.data.attendance });
        if (popup && result.url) popup.location.replace(result.url);
        else popup?.close();
      }
    } catch {
      popup?.close();
      setError(
        "Não foi possível salvar. Verifique sua conexão e tente novamente.",
      );
    } finally {
      sending.current = false;
      setBusy(false);
      setAttempt((v) => v + 1);
    }
  }

  if (saved)
    return (
      <div className={s.success} ref={success} tabIndex={-1} role="status">
        <span className={s.successHeart}>
          <Heart />
        </span>
        <h3>
          {saved.attendance ? "Esperamos por você!" : "Recebemos seu carinho!"}
        </h3>
        <p>
          {saved.attendance
            ? "Sua presença foi registrada. Estamos felizes por compartilhar esse dia com você."
            : "Sua resposta foi registrada. Obrigado por fazer parte da nossa história."}
        </p>
        {saved.url && (
          <a
            className={s.button}
            href={saved.url}
            target="_blank"
            rel="noreferrer"
          >
            Abrir mensagem no WhatsApp <ArrowUpRight size={16} />
          </a>
        )}
        <small>
          A mensagem está pronta. Toque em enviar no WhatsApp para avisar aos
          noivos.
        </small>
      </div>
    );
  return (
    <form className={s.form} method="post" onSubmit={send}>
      {preview && (
        <p className={s.previewNote}>Prévia do convite · sem envio de dados</p>
      )}
      {closed && (
        <p role="status">
          O período de confirmação foi encerrado. Fale com os noivos pelo
          WhatsApp.
        </p>
      )}
      <fieldset disabled={busy || closed}>
        <legend className={s.srOnly}>Sua confirmação de presença</legend>
        <label>
          Nome completo <span aria-hidden="true">*</span>
          <input
            name="guest"
            autoComplete="name"
            required
            maxLength={120}
            placeholder="Como podemos chamar você?"
          />
        </label>
        <div className={s.formRow}>
          <label>
            Você irá ao casamento? <span aria-hidden="true">*</span>
            <select
              required
              value={attendance}
              onChange={(ev) => {
                setAttendance(ev.target.value);
                setError("");
              }}
            >
              <option value="" disabled>
                Selecione sua resposta
              </option>
              <option value="yes">Sim, estarei presente!</option>
              <option value="no">Não poderei comparecer</option>
            </select>
          </label>
          <label>
            WhatsApp com DDD <span aria-hidden="true">*</span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel-national"
              required
              maxLength={22}
              placeholder="(86) 99999-9999"
            />
          </label>
        </div>
        {attendance === "yes" && (
          <div className={s.companions}>
            <span>Quantos acompanhantes?</span>
            <div className={s.stepper}>
              <button
                type="button"
                disabled={companions === 0}
                onClick={() => setCompanions((n) => n - 1)}
                aria-label="Remover acompanhante"
              >
                <Minus size={16} />
              </button>
              <output
                aria-live="polite"
                aria-label="Quantidade de acompanhantes"
              >
                {companions}
              </output>
              <button
                type="button"
                disabled={companions >= data.per_group - 1}
                onClick={() => setCompanions((n) => n + 1)}
                aria-label="Adicionar acompanhante"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        )}
        {attendance === "yes" &&
          Array.from({ length: companions }, (_, i) => (
            <label key={i}>
              Nome do acompanhante {i + 1} <span aria-hidden="true">*</span>
              <input
                name="guest"
                required
                maxLength={120}
                autoComplete="off"
                placeholder="Nome completo"
              />
            </label>
          ))}
        <label>
          Uma mensagem aos noivos <span className={s.optional}>(opcional)</span>
          <textarea
            name="message"
            maxLength={1000}
            rows={3}
            placeholder="Deixe um pouquinho do seu carinho…"
          />
        </label>
        <div className={s.honeypot} aria-hidden="true">
          <label>
            Deixe em branco
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {!preview && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
          <Challenge attempt={attempt} />
        )}
        <p
          className={s.formFeedback}
          ref={feedback}
          role={error ? "alert" : undefined}
          tabIndex={-1}
        >
          {error}
        </p>
        <button className={s.button} disabled={busy || closed} type="submit">
          {busy
            ? "Registrando sua resposta…"
            : attendance === "no"
              ? "Enviar resposta"
              : "Confirmar presença"}
          {!busy && <Send size={15} aria-hidden="true" />}
        </button>
        <p className={s.privacy}>
          Os dados serão usados pelos noivos para organizar o casamento. Após
          registrar, abriremos uma mensagem pronta no WhatsApp.
        </p>
      </fieldset>
    </form>
  );
}

export default function Invitation({
  data,
  preview = false,
}: {
  data: InvitationData;
  preview?: boolean;
}) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const opened = phase === "open";
  useEffect(() => {
    if (opened) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened]);
  useEffect(
    () => () => {
      if (openingTimer.current) clearTimeout(openingTimer.current);
    },
    [],
  );
  useEffect(() => {
    const pause = () => {
      if (document.hidden) audio.current?.pause();
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  useEffect(() => {
    if (!opened) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    const hero = document.getElementById("convite");
    const navObserver = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { rootMargin: "-90px 0px 0px 0px" },
    );
    if (hero) navObserver.observe(hero);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return () => navObserver.disconnect();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-wait");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    const nodes = document.querySelectorAll("[data-gi-reveal]");
    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top > innerHeight) {
        node.setAttribute("data-wait", "");
        observer.observe(node);
      }
    });
    return () => {
      navObserver.disconnect();
      observer.disconnect();
      nodes.forEach((node) => node.removeAttribute("data-wait"));
    };
  }, [opened]);
  function finish() {
    if (openingTimer.current) clearTimeout(openingTimer.current);
    setPhase("open");
  }
  function open() {
    if (phase !== "closed") return;
    setPhase("opening");
    void audio.current?.play().catch(() => setPlaying(false));
    openingTimer.current = setTimeout(
      finish,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 4100,
    );
  }
  return (
    <div className={s.site}>
      <audio
        ref={audio}
        src={wedding.music}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {!opened && (
        <section
          className={`${s.opening} ${phase === "opening" ? s.animating : ""}`}
          aria-label={`Abertura do convite de ${wedding.names.join(" e ")}`}
        >
          <div className={s.openingBorder} aria-hidden="true" />
          <div className={s.envelope}>
            <img
              className={s.envelopeBack}
              src={asset("envelope-aberto.webp")}
              width={941}
              height={1672}
              alt=""
              fetchPriority="high"
            />
            <div className={s.emergingCard} aria-hidden="true">
              <img
                src={asset("cartao.webp")}
                width={941}
                height={1672}
                alt=""
              />
              <span>
                {wedding.names[0]}
                <br />
                <i>&</i>
                <br />
                {wedding.names[1]}
                <small>{wedding.shortDate}</small>
              </span>
            </div>
            <img
              className={s.envelopeClosed}
              src={asset("envelope-fechado.webp")}
              width={941}
              height={1672}
              alt="Envelope de papel perolado com lacre bordô e monograma G e I"
              fetchPriority="high"
            />
            <img
              className={s.envelopeFlap}
              src={asset("envelope-fechado.webp")}
              width={941}
              height={1672}
              alt=""
              aria-hidden="true"
            />
            <img
              className={s.envelopePocket}
              src={asset("envelope-aberto.webp")}
              width={941}
              height={1672}
              alt=""
              aria-hidden="true"
            />
            <button
              className={s.sealButton}
              onClick={open}
              type="button"
              disabled={phase !== "closed"}
              aria-label="Toque no lacre para abrir o convite"
            >
              <img
                src={asset("lacre.webp")}
                width={1100}
                height={1100}
                alt=""
              />
            </button>
          </div>
          <p className={s.openInstruction}>
            {phase === "closed"
              ? "Toque para abrir"
              : "Uma história de amor se revela…"}
          </p>
          {phase === "opening" && (
            <button className={s.skip} type="button" onClick={finish}>
              Pular abertura <ArrowUpRight size={14} />
            </button>
          )}
          <noscript>
            Ative o JavaScript para abrir o convite interativo.
          </noscript>
        </section>
      )}
      <div
        className={`${s.content} ${opened ? s.unfolded : ""}`}
        inert={!opened}
        aria-hidden={!opened}
      >
        <a href="#convite" className={s.skipLink}>
          Ir para o convite
        </a>
        <header className={s.header} data-stuck={scrolled}>
          <a
            className={s.monogram}
            href="#convite"
            aria-label={`${wedding.names.join(" e ")} — início`}
          >
            {wedding.names[0][0]}
            <span>&</span>
            {wedding.names[1][0]}
          </a>
          <nav aria-label="Navegação do convite">
            <a href="#convite">O convite</a>
            <a href="#celebracao">Celebração</a>
            <a href="#presentes">Presentes</a>
            <a href="#presenca">Presença</a>
          </nav>
        </header>
        <main>
          <section id="convite" className={s.hero} aria-labelledby="couple">
            <img
              className={s.heroArt}
              src={asset("fundo.webp")}
              width={940}
              height={1672}
              alt=""
              fetchPriority="high"
            />
            <div className={s.heroFrame} aria-hidden="true" />
            <div className={s.heroText}>
              <h1 ref={heading} tabIndex={-1} id="couple">
                <span>{wedding.names[0]}</span>
                <i>&</i>
                <span>{wedding.names[1]}</span>
              </h1>
              <p>{wedding.invitation}</p>
              <div className={s.heroDate}>
                <span />
                <time dateTime={data.starts_at}>{wedding.dateLabel}</time>
                <span />
              </div>
            </div>
            <a className={s.scroll} href="#contagem">
              <span>Uma história para celebrar</span>
              <ArrowDown size={21} aria-hidden="true" />
            </a>
            <div className={s.petals} aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
          </section>
          <section
            id="contagem"
            className={s.waiting}
            aria-labelledby="countdown-title"
          >
            <img
              className={s.roseCorner}
              src={asset("rosas.webp")}
              width={1100}
              height={1100}
              alt=""
              loading="lazy"
            />
            <div data-gi-reveal>
              <Ornament />
              <h2 id="countdown-title">O grande dia está chegando</h2>
              <p>Cada segundo nos aproxima do nosso sim.</p>
              <Countdown at={data.starts_at} />
              <Ornament />
            </div>
          </section>
          <section
            id="celebracao"
            className={s.ceremony}
            aria-labelledby="ceremony-title"
          >
            <figure className={s.rings} data-gi-reveal>
              <img
                src={asset("aliancas.webp")}
                width={941}
                height={1672}
                loading="lazy"
                alt="Duas alianças douradas sobre cetim marfim, ao lado de uma rosa vermelha"
              />
              <span aria-hidden="true" />
            </figure>
            <div className={s.ceremonyText} data-gi-reveal>
              <h2 id="ceremony-title">{wedding.ceremony.title}</h2>
              <Ornament />
              <time className={s.eventTime} dateTime={data.starts_at}>
                {wedding.ceremony.time}
              </time>
              <p className={s.eventDate}>{wedding.dateLabel}</p>
              <h3>{wedding.ceremony.venue}</h3>
              <address>{wedding.ceremony.address}</address>
              <a
                className={s.outlineButton}
                target="_blank"
                rel="noreferrer"
                href={maps(wedding.ceremony.venue, wedding.ceremony.address)}
              >
                <MapPin size={16} aria-hidden="true" /> Ver localização{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </section>
          <section
            id="recepcao"
            className={s.dinner}
            aria-labelledby="dinner-title"
          >
            <div className={s.dinnerVisual} data-gi-reveal>
              <figure className={s.dinnerPortrait}>
                <div className={s.dinnerImage}>
                  <img
                    src={asset("jantar-romantico.webp")}
                    width={941}
                    height={1672}
                    alt="Jantar à luz de velas, com rosas vermelhas, uma taça e um prato de carne com massa"
                    loading="lazy"
                  />
                </div>
              </figure>
              <div className={s.dinnerGallery}>
                <figure>
                  <img
                    src={asset("banquete.webp")}
                    width={941}
                    height={1672}
                    loading="lazy"
                    alt="Banquete de carnes e massas com arranjos de rosas vermelhas e brancas"
                  />
                </figure>
                <figure>
                  <img
                    src={asset("picanha.webp")}
                    width={941}
                    height={1672}
                    loading="lazy"
                    alt="Picanha e espetos dourados na brasa"
                  />
                </figure>
              </div>
            </div>
            <div className={s.dinnerText} data-gi-reveal>
              <h2 id="dinner-title">{wedding.dinner.title}</h2>
              <Ornament light />
              <p className={s.dinnerTime}>{wedding.dinner.time}</p>
              <h3>{wedding.dinner.venue}</h3>
              <address>{wedding.dinner.address}</address>
              <p>{wedding.dinner.description}</p>
              <div className={s.price}>
                <strong>{wedding.dinner.price}</strong>
                <span>por pessoa</span>
              </div>
              <p className={s.dinnerNote}>{wedding.dinner.note}</p>
              <a
                className={s.outlineButton}
                href={maps(wedding.dinner.venue, wedding.dinner.address)}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={16} aria-hidden="true" /> Ver localização{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </section>
          <section
            id="presentes"
            className={s.presents}
            aria-labelledby="gifts-title"
          >
            <div data-gi-reveal>
              <Ornament />
              <h2 id="gifts-title">Gestos de carinho</h2>
              <p className={s.sectionIntro}>
                Sua presença é o que mais desejamos.
                <br />
                Se quiser nos presentear, deixamos aqui três formas de fazer
                parte do nosso novo começo.
              </p>
              <Gifts />
            </div>
          </section>
          <section
            id="presenca"
            className={s.response}
            aria-labelledby="response-title"
          >
            <img
              className={s.responseRoses}
              src={asset("rosas.webp")}
              width={1100}
              height={1100}
              alt=""
              loading="lazy"
            />
            <div className={s.responseInner} data-gi-reveal>
              <Ornament />
              <h2 id="response-title">Sua presença é o nosso presente</h2>
              <p className={s.sectionIntro}>
                Esse dia será ainda mais especial com você.
                <br />
                Conte para nós se poderemos celebrar juntos.
              </p>
              <Response data={data} preview={preview} />
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <Ornament />
          <p>Com amor,</p>
          <span className={s.footerNames}>{wedding.couple}</span>
          <small>{wedding.shortDate} &nbsp; · &nbsp; Teresina, Piauí</small>
          <a href="/" className={s.credit}>
            Convite por MTS Arts <ArrowUpRight size={11} />
          </a>
        </footer>
        <button
          className={s.music}
          type="button"
          aria-label={playing ? "Pausar música" : "Ativar música"}
          aria-pressed={playing}
          onClick={() => {
            if (playing) audio.current?.pause();
            else void audio.current?.play().catch(() => setPlaying(false));
          }}
        >
          {playing ? (
            <Pause size={17} aria-hidden="true" />
          ) : (
            <Music2 size={17} aria-hidden="true" />
          )}
          <span>{playing ? "Pausar música" : "Ativar música"}</span>
        </button>
      </div>
    </div>
  );
}
