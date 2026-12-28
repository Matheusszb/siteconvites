"use client";
import { playMedia } from "@/app/invitation/playback";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarPlus,
  MapPin,
  Music2,
  Pause,
  MessageCircle,
  Check,
  Plus,
} from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import Countdown from "@/app/Countdown";
import { mask } from "@/lib/model";
import { event, art } from "@/convites/aniversariomoises/config";
import { presentation, type Presentation } from "./presentation";
import { calendar } from "./calendar";
import Opening from "./Opening";
import FrameBrand from "./FrameBrand";
import s from "./birthday.module.css";

const defaultInfo = presentation();
const firstName = event.name.split(" ")[0];
export default function Birthday({
  id = "",
  limit,
  closed = false,
  preview = false,
  info = defaultInfo,
  demo,
}: {
  id?: string;
  limit: number;
  closed?: boolean;
  preview?: boolean;
  info?: Presentation;
  demo?: { response: ReactNode; contact: string };
}) {
  const [stage, setStage] = useState<"closed" | "revealing" | "open">("closed");
  const [fallback, setFallback] = useState(false);
  const [playing, setPlaying] = useState(false),
    [musicError, setMusicError] = useState(false),
    [moving, setMoving] = useState(true);
  const audio = useRef<HTMLAudioElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    root = useRef<HTMLDivElement>(null);
  const contact = demo
    ? demo.contact
    : `https://wa.me/${event.whatsapp}?text=${encodeURIComponent(`Olá, ${firstName}! Tenho uma dúvida sobre seu aniversário de ${event.age} anos.`)}`;
  function startMusic() {
    if (audio.current?.paused)
      void playMedia(audio.current).catch(() => setPlaying(false));
  }
  useEffect(() => {
    if (stage === "open") title.current?.focus({ preventScroll: true });
  }, [stage]);
  useEffect(() => {
    if (
      stage !== "open" ||
      !root.current ||
      !moving ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const elements =
      root.current.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.inView = "true";
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.12 },
    );
    for (const element of elements) {
      if (element.getBoundingClientRect().top < innerHeight)
        element.dataset.inView = "true";
      observer.observe(element);
    }
    root.current.dataset.enhanced = "true";
    return () => observer.disconnect();
  }, [stage, moving]);
  function saveDate() {
    const url = URL.createObjectURL(
      new Blob([calendar(info)], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "aniversario-moises-alves.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const sound = event.music ? (
    <button
      type="button"
      className={s.soundButton}
      aria-label={playing ? "Pausar música" : "Tocar música"}
      aria-pressed={playing}
      onClick={() => (playing ? audio.current?.pause() : startMusic())}
    >
      {playing ? (
        <Pause size={16} aria-hidden />
      ) : (
        <Music2 size={16} aria-hidden />
      )}
      <span>{playing ? "Música ligada" : "Música"}</span>
    </button>
  ) : null;
  return (
    <div
      ref={root}
      className={s.page}
      data-motion={moving ? "on" : "off"}
      data-stage={stage}
      data-revealed={stage !== "closed" || undefined}
    >
      {event.music && (
        <audio
          ref={audio}
          src={event.music}
          preload="none"
          loop
          onPlaying={() => {
            setPlaying(true);
            setMusicError(false);
          }}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setMusicError(true);
          }}
        />
      )}
      <div inert={stage !== "open"}>
        <header className={s.header}>
          <a
            className={s.monogram}
            href="#convite"
            aria-label={`${event.name}, início`}
          >
            M<span>A</span>
          </a>
          <nav aria-label="Navegação do convite">
            <a href="#encontro">O encontro</a>
            <a href="#presenca">
              Sua presença <ArrowDown size={12} aria-hidden />
            </a>
          </nav>
        </header>
        <main>
          <section
            id="convite"
            className={s.hero}
            aria-labelledby="moises-title"
          >
            <div className={s.cinema}>
              <img
                data-landing-frame
                data-party-picture
                className={s.heroImage}
                src={art(fallback ? "portas-abertas" : "quadro-final")}
                width="720"
                height="1280"
                alt={`Cenário preto e dourado da celebração de ${event.age} anos`}
              />
              <div className={s.heroVeil} />
              <div className={s.heroContent}>
                <p className={s.partyLabel}>LET’S PARTY</p>
                <h1 ref={title} tabIndex={-1} id="moises-title">
                  {firstName}
                  <span>{event.name.split(" ").slice(1).join(" ")}</span>
                </h1>
                <p className={s.heroAge}>
                  {event.age} ANOS <i /> UM NOVO CAPÍTULO
                </p>
                <p className={s.heroMessage}>
                  Venha celebrar comigo.
                  <br />
                  Essa noite também é sobre ter você aqui.
                </p>
                <p className={s.heroDate}>
                  {info.day} <span>{info.month}</span> {info.date.slice(0, 4)}
                  {info.time && (
                    <>
                      <i />
                      {info.time}
                    </>
                  )}
                </p>
                <a href="#presenca" className={s.goldButton}>
                  Quero celebrar com você <ArrowDown size={15} aria-hidden />
                </a>
                <a href="#carta" className={s.discover}>
                  Conheça os detalhes <ArrowDown size={13} aria-hidden />
                </a>
              </div>
              <FrameBrand />
            </div>
            <span className={s.sideNote}>UM CONVITE PARA CELEBRAR A VIDA</span>
          </section>
          <section id="carta" className={s.letter}>
            <div data-reveal className={s.letterTitle}>
              <img
                src={art("numero-22")}
                width="1536"
                height="1024"
                alt="22"
                loading="lazy"
              />
              <h2>
                Novas histórias.
                <br />
                <em>Os mesmos laços.</em>
              </h2>
            </div>
            <div data-reveal className={s.letterBody}>
              <p className={s.salutation}>Este convite é para você.</p>
              <p>
                Chegar aos {event.age} é abrir as portas para um novo ciclo:
                mais histórias para viver, encontros para guardar e motivos para
                sorrir.
              </p>
              <p>
                Quero celebrar esse momento cercado de quem torna a vida mais
                especial. Por isso, faço questão de ter você comigo.
              </p>
              <p>
                Venha brindar, compartilhar sorrisos e fazer parte dessa
                lembrança. A melhor parte da festa é quem a gente tem por perto.
              </p>
              <span className={s.signature}>Com carinho, {firstName}</span>
            </div>
          </section>
          <section
            id="encontro"
            className={s.detailsSection}
            aria-labelledby="details-title"
          >
            <div data-reveal className={s.sectionHeading}>
              <span>O ENCONTRO</span>
              <h2 id="details-title">
                Já pode marcar
                <br />
                <em>na sua agenda.</em>
              </h2>
              <p>Um dia especial fica ainda melhor com as pessoas certas.</p>
            </div>
            <div data-reveal className={s.eventDetails}>
              <div className={s.dateRow}>
                <strong>{info.day}</strong>
                <div>
                  <span>{info.weekday}</span>
                  <p>
                    {info.month} de {info.date.slice(0, 4)}
                  </p>
                  {info.time && <b>Às {info.time}</b>}
                </div>
              </div>
              <div className={s.locationRow}>
                <MapPin size={22} strokeWidth={1.3} aria-hidden />
                <div>
                  <span>ONDE VAMOS CELEBRAR</span>
                  <h3>{info.venue}</h3>
                  {info.address && <p>{info.address}</p>}
                </div>
              </div>
              <div className={s.detailActions}>
                <button type="button" onClick={saveDate}>
                  <CalendarPlus size={17} aria-hidden />
                  Salvar a data
                </button>
                {info.mapsUrl && (
                  <a href={info.mapsUrl} target="_blank" rel="noreferrer">
                    <MapPin size={17} aria-hidden />
                    Como chegar
                    <ArrowUpRight size={13} aria-hidden />
                  </a>
                )}
              </div>
            </div>
            {info.startsAt && (
              <div data-reveal className={s.countdown}>
                <p>CONTANDO OS DIAS PARA ESTAR COM VOCÊ</p>
                <Countdown
                  at={info.startsAt}
                  ended="A data da celebração chegou."
                />
              </div>
            )}
          </section>
          <section
            id="presenca"
            className={s.presence}
            aria-labelledby="presence-title"
          >
            <img
              className={s.balloons}
              src={art("baloes")}
              width="1024"
              height="1536"
              loading="lazy"
              alt=""
            />
            <div data-reveal className={s.presenceIntro}>
              <span className={s.sectionLabel}>
                VOCÊ FAZ PARTE DESSA HISTÓRIA
              </span>
              <h2 id="presence-title">
                Sua presença
                <br />
                <em>faz a festa.</em>
              </h2>
              <p>
                Para preparar a lista de convidados com carinho, me conte se
                você vem e quem vai celebrar com você.
              </p>
              {info.deadlineLabel && (
                <p className={s.deadline}>
                  Confirme até <strong>{info.deadlineLabel}</strong>.
                </p>
              )}
            </div>
            <div data-reveal className={s.responsePanel}>
              <ol className={s.steps}>
                <li>
                  <span>01</span>
                  <div>
                    <h3>Conte que você vem</h3>
                    <p>Preencha seu nome e WhatsApp.</p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <h3>Inclua seus acompanhantes</h3>
                    <p>Informe o total de pessoas e o nome de cada uma.</p>
                  </div>
                </li>
                <li>
                  <span>
                    <Check size={16} aria-hidden />
                  </span>
                  <div>
                    <h3>Pronto para celebrar</h3>
                    <p>
                      {demo
                        ? "Experimente a confirmação com dados de exemplo, sem enviar informações."
                        : "Após salvar, você também pode enviar a confirmação pelo WhatsApp."}
                    </p>
                  </div>
                </li>
              </ol>
              <div className={s.rsvp}>
                {demo ? (
                  demo.response
                ) : (
                  <RSVP
                    id={id}
                    slug={event.slug}
                    limit={limit}
                    preview={preview}
                    closed={closed}
                    autoOpenWhatsApp={false}
                  />
                )}
                {closed && <p role="status">Confirmações encerradas.</p>}
              </div>
              <p className={s.responseNote}>
                Leva só um instante. E me ajuda a esperar por você.
              </p>
            </div>
          </section>
          <section className={s.questions} aria-labelledby="questions-title">
            <div data-reveal>
              <span className={s.sectionLabel}>ANTES DE CELEBRAR</span>
              <h2 id="questions-title">
                Ficou alguma
                <br />
                <em>dúvida?</em>
              </h2>
              <p>
                {demo
                  ? "Fale com a MTS Arts para personalizar este modelo."
                  : "Você também pode falar diretamente comigo."}
              </p>
              <a
                className={s.contact}
                href={contact}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} aria-hidden />
                {demo ? "Quero este modelo" : `Falar com ${firstName}`}
                <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
            <div data-reveal className={s.answers}>
              <details>
                <summary>
                  Como incluo os acompanhantes?
                  <Plus size={17} aria-hidden />
                </summary>
                <p>
                  No formulário, ajuste a quantidade de pessoas, incluindo você,
                  e preencha o nome dos acompanhantes. É possível informar até{" "}
                  {limit} {limit === 1 ? "pessoa" : "pessoas"} por confirmação.
                </p>
              </details>
              <details>
                <summary>
                  Como sei que minha presença foi registrada?
                  <Plus size={17} aria-hidden />
                </summary>
                <p>
                  {demo
                    ? "Este modelo oferece uma simulação sem gravar presenças. No convite publicado, a confirmação é registrada e gera um código para o convidado."
                    : "Após salvar seus dados, você verá a mensagem de presença confirmada e um código de registro. Depois, poderá escolher enviar a confirmação ao meu WhatsApp."}
                </p>
              </details>
              {info.deadlineLabel && (
                <details>
                  <summary>
                    Até quando posso confirmar?
                    <Plus size={17} aria-hidden />
                  </summary>
                  <p>
                    O prazo é {info.deadlineLabel}. Se precisar falar sobre sua
                    confirmação, entre em contato comigo pelo WhatsApp.
                  </p>
                </details>
              )}
              <details>
                <summary>
                  Preciso de ajuda com o local.
                  <Plus size={17} aria-hidden />
                </summary>
                <p>
                  Vamos celebrar na {info.venue}.
                  {info.address
                    ? ` O endereço é ${info.address}.`
                    : " Fale comigo para combinar os detalhes da chegada."}
                </p>
                <a href={contact} target="_blank" rel="noreferrer">
                  {demo
                    ? "Falar com a MTS Arts"
                    : `WhatsApp: ${mask(event.whatsapp)}`}
                </a>
              </details>
            </div>
          </section>
          <footer className={s.footer}>
            <img
              src={art("bolo")}
              width="1214"
              height="1295"
              loading="lazy"
              alt="Bolo preto com flores e velas douradas"
            />
            <div>
              <p>{event.age} anos. Mais uma história para contar.</p>
              <h2>
                Que bom que você
                <br />
                <em>faz parte dela.</em>
              </h2>
              <span className={s.signature}>Te espero, {firstName}</span>
              <a href="#convite">
                Voltar ao início <ArrowUpRight size={13} aria-hidden />
              </a>
            </div>
            <small>
              {info.dateLabel} <i>·</i> {event.name}
            </small>
          </footer>
        </main>
        <div className={s.utilities}>
          {sound}
          <button
            type="button"
            className={s.motionToggle}
            aria-pressed={!moving}
            onClick={() => setMoving(!moving)}
          >
            {moving ? "Pausar efeitos" : "Ativar efeitos"}
          </button>
          {musicError && <span role="status">Áudio indisponível.</span>}
        </div>
      </div>
      {stage !== "open" && (
        <Opening
          onOpen={() => setStage("open")}
          onReveal={(useFallback) => {
            setFallback(useFallback);
            setStage("revealing");
          }}
          onInteract={startMusic}
          sound={sound}
        />
      )}
    </div>
  );
}
