"use client";
import { playMedia } from "@/app/invitation/playback";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Copy, MapPin, Pointer } from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import wedding, { couple, dateLabel, slug } from "./details.json";
import s from "./wedding.module.css";

const folder = `/convites/${slug}/`;
const [bride, groom] = couple.split(" & ");

function Monogram() {
  return (
    <Image
      className={s.mark}
      src={folder + "monograma.webp"}
      alt=""
      width={480}
      height={475}
      unoptimized
    />
  );
}

const [day, month, year] = dateLabel.split("/");
const target = Date.parse(
  `${year}-${month}-${day}T${wedding.time || "00:00"}:00-03:00`,
);

function Countdown() {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    function tick() {
      setSeconds(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  if (seconds === 0) return null;
  const units = [
    ["dias", 86400, Infinity],
    ["horas", 3600, 24],
    ["minutos", 60, 60],
    ["segundos", 1, 60],
  ] as const;
  return (
    <div
      className={s.countdown}
      role="timer"
      aria-label="Tempo até o casamento"
    >
      {units.map(([label, unit, modulo]) => (
        <div key={label}>
          <b>
            {seconds === null
              ? "–"
              : String(Math.floor(seconds / unit) % modulo).padStart(2, "0")}
          </b>
          {label}
        </div>
      ))}
    </div>
  );
}

function Gift() {
  const [message, setMessage] = useState("");
  const key = useRef<HTMLElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(wedding.pix.key);
      setMessage("Chave Pix copiada!");
    } catch {
      const selection = window.getSelection();
      if (key.current && selection) {
        selection.selectAllChildren(key.current);
        if (document.execCommand("copy")) {
          setMessage("Chave Pix copiada!");
          selection.removeAllRanges();
          return;
        }
      }
      setMessage("Selecione a chave acima para copiar manualmente.");
    }
  }
  return (
    <section className={s.gift}>
      <Image
        src={folder + "flores.webp"}
        width={550}
        height={550}
        alt=""
        unoptimized
      />
      <h2>Presentes aos noivos</h2>
      <p>{wedding.gift}</p>
      <p>
        {wedding.pix.name} · {wedding.pix.bank}
      </p>
      <strong ref={key}>{wedding.pix.key}</strong>
      <button className="btn" onClick={copy}>
        <Copy size={16} />
        Copiar chave Pix
      </button>
      <small role="status">{message}</small>
    </section>
  );
}

type Props = {
  music: boolean;
  rsvp: { id: string; limit: number; closed: boolean } | null;
};

export default function Invitation({ music, rsvp }: Props) {
  const [phase, setPhase] = useState<
    "closed" | "opening" | "revealing" | "open"
  >("closed");
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const track = useRef<HTMLAudioElement>(null);
  const gain = useRef<GainNode | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(
    () => () => {
      const context = gain.current?.context as AudioContext | undefined;
      void context?.close();
    },
    [],
  );

  useEffect(() => {
    if (phase === "open") {
      heading.current?.focus({ preventScroll: true });
      return;
    }
    if (phase === "revealing") {
      const timer = setTimeout(
        () => setPhase("open"),
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450,
      );
      return () => clearTimeout(timer);
    }
    if (phase !== "opening") return;
    // Uma conexão travada também precisa liberar o convite, mesmo sem evento de erro.
    const video = film.current!;
    let lastTime = video.currentTime;
    const watchdog = setInterval(() => {
      if (!document.hidden && video.currentTime === lastTime) reveal();
      lastTime = video.currentTime;
    }, 8000);
    return () => clearInterval(watchdog);
  }, [phase]);

  function reveal() {
    setPhase((current) => (current === "opening" ? "revealing" : current));
  }

  function openEnvelope() {
    const video = film.current;
    play();
    setPhase("opening");
    if (!video || video.error) return reveal();
    video.muted = true;
    void playMedia(video).catch(reveal);
  }

  function play() {
    const audio = track.current;
    if (!audio) return;
    // iOS controla o volume do elemento. O ganho permite a entrada gradual.
    if (!gain.current && typeof AudioContext !== "undefined") {
      try {
        const context = new AudioContext();
        const node = context.createGain();
        node.gain.value = 0;
        node.connect(context.destination);
        context.createMediaElementSource(audio).connect(node);
        gain.current = node;
      } catch {
        // Mantém o player nativo disponível se Web Audio estiver indisponível.
      }
    }
    const context = gain.current?.context as AudioContext | undefined;
    if (context)
      void Promise.resolve()
        .then(() => context.resume())
        .catch(() => setPlaying(false));
    void playMedia(audio).catch(() => setPlaying(false));
  }

  function fadeIn() {
    const node = gain.current;
    if (node) {
      const now = node.context.currentTime;
      node.gain.cancelScheduledValues(now);
      node.gain.setValueAtTime(0, now);
      node.gain.linearRampToValueAtTime(0.55, now + 3);
    }
    setPlaying(true);
  }

  return (
    <main className={s.invitation}>
      {music && !failed && (
        <>
          <audio
            ref={track}
            src={folder + wedding.music}
            loop
            preload="none"
            onPlaying={fadeIn}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
          {phase === "open" && (
            <button
              className={s.music}
              aria-label={playing ? "Pausar música" : "Tocar música"}
              onClick={() => (playing ? track.current?.pause() : play())}
            >
              {playing ? <Pause size={19} /> : <Music2 size={19} />}
            </button>
          )}
        </>
      )}
      {phase !== "open" && (
        <div className={s.envelope} data-phase={phase}>
          <video
            ref={film}
            src={folder + "abertura.mp4?v=lacre"}
            poster={folder + "envelope.webp"}
            preload="auto"
            muted
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            onEnded={reveal}
            onError={reveal}
          />
          <div className={s.inscription}>
            <div className={s.names}>
              {bride} <span>&amp;</span> {groom}
            </div>
            <time dateTime={`${year}-${month}-${day}`}>
              {dateLabel.replaceAll("/", " · ")}
            </time>
          </div>
          <button
            type="button"
            disabled={phase !== "closed"}
            onClick={openEnvelope}
          >
            <span className={s.hint}>
              <Pointer aria-hidden="true" strokeWidth={1.5} />
              {wedding.sealHint}
            </span>
          </button>
        </div>
      )}
      <div
        className={s.paper}
        inert={phase === "closed" || phase === "opening"}
      >
        <header className={s.cover}>
          <Monogram />
          <h1 ref={heading} tabIndex={-1}>
            {couple}
          </h1>
          <time dateTime={`${year}-${month}-${day}`}>
            {dateLabel.replaceAll("/", " · ")}
          </time>
          <Image
            className={s.portrait}
            src={folder + "jardim.webp?v=montanhas"}
            preload
            width={864}
            height={1152}
            alt="Franciele e Maycon com as montanhas ao fundo"
            unoptimized
          />
          <p>{wedding.caption}</p>
          {(phase === "revealing" || phase === "open") && <Countdown />}
        </header>
        <section className={s.story}>
          <h2>Nossa história</h2>
          <blockquote>“{wedding.story[0]}”</blockquote>
          <div>
            <Image
              src={folder + "parque.webp"}
              width={864}
              height={1152}
              alt="Franciele e Maycon abraçados em um parque arborizado"
              unoptimized
            />
          </div>
          <p>{wedding.story[1]}</p>
        </section>
        <section className={s.rings} aria-label="Nossas alianças">
          <Image
            src={folder + "aliancas.webp"}
            width={814}
            height={529}
            alt="Alianças de ouro, uma delas com detalhes florais e pedras"
            unoptimized
          />
          <blockquote>“{wedding.verse}”</blockquote>
          <cite>{wedding.reference}</cite>
        </section>
        <section className={s.venue}>
          <h2>Nosso casamento</h2>
          <p>
            {dateLabel}
            {wedding.time && " · " + wedding.time}
          </p>
          <h3>{wedding.venue}</h3>
          <div className={s.gallery}>
            <Image
              src={folder + "rancho.webp"}
              width={1020}
              height={892}
              alt="Jardim do rancho"
              unoptimized
            />
            <Image
              src={folder + "entrada.webp"}
              width={820}
              height={707}
              alt="Entrada do rancho"
              unoptimized
            />
            <Image
              src={folder + "piscina.webp"}
              width={790}
              height={961}
              alt="Área da piscina"
              unoptimized
            />
          </div>
          {wedding.address && <p>{wedding.address}</p>}
          {(wedding.mapsUrl || wedding.address) && (
            <a
              className="btn"
              href={
                wedding.mapsUrl ||
                "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(wedding.address)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={17} />
              Como chegar
            </a>
          )}
        </section>
        <Gift />
        <section className={s.confirm}>
          <h2>Confirmação de presença</h2>
          {rsvp?.closed ? (
            <p>As confirmações foram encerradas.</p>
          ) : (
            <RSVP
              id={rsvp?.id ?? ""}
              slug={slug}
              preview={!rsvp}
              limit={rsvp?.limit ?? 200}
              wedding={{ seal: folder + "monograma.webp" }}
            />
          )}
        </section>
        <footer className={s.closing}>
          <Image
            className={s.sunset}
            src={folder + "praia.webp"}
            alt="Franciele e Maycon na praia ao pôr do sol"
            width={839}
            height={1875}
            unoptimized
          />
          <Monogram />
          <p>{wedding.closing}</p>
          <strong>{couple}</strong>
          <a href={wedding.credit.url}>{wedding.credit.label}</a>
        </footer>
      </div>
    </main>
  );
}
