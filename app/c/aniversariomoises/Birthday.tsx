"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  MapPin,
  Music2,
  Pause,
  Sparkles,
} from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import { event, art } from "@/convites/aniversariomoises/config";
import Opening from "./Opening";
import s from "./birthday.module.css";

export default function Birthday({
  id = "",
  limit,
  closed = false,
  preview = false,
}: {
  id?: string;
  limit: number;
  closed?: boolean;
  preview?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [moving, setMoving] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const map = /^https:\/\//i.test(event.mapsUrl)
    ? event.mapsUrl
    : event.address
      ? "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(event.address)
      : "";
  function startMusic() {
    if (audio.current?.paused)
      void audio.current.play().catch(() => setPlaying(false));
  }
  useEffect(() => {
    if (open) title.current?.focus({ preventScroll: true });
  }, [open]);
  return (
    <div
      className={s.page}
      data-motion={moving ? "on" : "off"}
      data-revealed={open || undefined}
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
      <div inert={!open}>
        <header className={s.header}>
          <a
            className={s.monogram}
            href="#convite"
            aria-label="Moisés Alves, início"
          >
            M<span>A</span>
          </a>
          <span>
            13 <i>·</i> 02 <i>·</i> 2027
          </span>
          <a className={s.headerLink} href="#celebrar">
            O convite <ArrowDown size={13} aria-hidden />
          </a>
        </header>
        <main id="convite" className={s.main}>
          <section className={s.hero} aria-labelledby="moises-title">
            <div className={s.scene}>
              <img
                data-party-picture
                className={s.partyPicture}
                src={art("portas-abertas")}
                width="1051"
                height="1497"
                alt="Festa de 22 anos com portas douradas, balões pretos e bolo"
              />
              <span className={s.sceneCaption}>
                UMA NOVA IDADE. UMA NOITE ESPECIAL.
              </span>
              <div className={s.sceneEdge} aria-hidden="true" />
            </div>
            <div className={s.invite}>
              <div className={s.confetti} aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <i key={i} style={{ "--i": i } as React.CSSProperties} />
                ))}
              </div>
              <p className={s.partyLabel}>LET’S PARTY</p>
              <h1 id="moises-title" ref={title} tabIndex={-1}>
                {event.name.split(" ")[0]}
                <span>{event.name.split(" ").slice(1).join(" ")}</span>
              </h1>
              <div className={s.age}>
                <img
                  src={art("numero-22")}
                  width="1536"
                  height="1024"
                  alt="22"
                />
                <span>ANOS</span>
              </div>
              <img
                className={s.divider}
                src={art("divisoria")}
                width="2172"
                height="724"
                alt=""
              />
              <p className={s.invitationLine}>Venha celebrar comigo!</p>
              <div className={s.date}>
                <span>SÁBADO</span>
                <time dateTime={event.date}>
                  <strong>{event.date.slice(8)}</strong>
                  <span>
                    fevereiro<small>{event.date.slice(0, 4)}</small>
                  </span>
                </time>
                {event.time && <p>{event.time}</p>}
              </div>
              <p className={s.venue}>{event.venue}</p>
              {event.address && <p className={s.address}>{event.address}</p>}
              <div className={s.rsvp}>
                <RSVP
                  id={id}
                  slug={event.slug}
                  limit={limit}
                  preview={preview}
                  closed={closed}
                  autoOpenWhatsApp={false}
                />
                {closed && <p role="status">Confirmações encerradas.</p>}
              </div>
              {map && (
                <a
                  className={s.map}
                  href={map}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin size={16} aria-hidden />
                  Como chegar
                  <ArrowUpRight size={14} aria-hidden />
                </a>
              )}
              <a className={s.scrollLink} href="#celebrar">
                Um brinde a esse momento <ArrowDown size={13} aria-hidden />
              </a>
            </div>
          </section>
          <section
            className={s.celebration}
            id="celebrar"
            aria-labelledby="celebrate-title"
          >
            <img
              className={s.balloons}
              src={art("baloes")}
              width="1024"
              height="1536"
              alt=""
              loading="lazy"
            />
            <div className={s.celebrationText}>
              <Sparkles size={22} strokeWidth={1} aria-hidden />
              <h2 id="celebrate-title">
                A melhor parte
                <br />é ter você <em>por perto.</em>
              </h2>
              <p>
                22 anos, novas histórias e muitos motivos para celebrar. Vamos
                viver esse momento juntos?
              </p>
              <a href="#convite">
                Espero você! <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
            <div className={s.cake}>
              <img
                src={art("bolo")}
                width="1214"
                height="1295"
                alt="Bolo preto com flores e velas douradas"
                loading="lazy"
              />
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <span>Moisés Alves</span>
          <p>
            13.02.2027 <i>✦</i> Feito para celebrar.
          </p>
        </footer>
        <div className={s.utilities}>
          {event.music && (
            <button
              type="button"
              className={s.utility}
              aria-label={playing ? "Pausar música" : "Tocar música"}
              aria-pressed={playing}
              onClick={() => (playing ? audio.current?.pause() : startMusic())}
            >
              {playing ? (
                <Pause size={17} aria-hidden />
              ) : (
                <Music2 size={17} aria-hidden />
              )}
            </button>
          )}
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
      {!open && (
        <Opening onOpen={() => setOpen(true)} onInteract={startMusic} />
      )}
    </div>
  );
}
