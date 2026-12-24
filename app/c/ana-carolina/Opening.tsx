"use client";
import { useEffect, useRef, useState } from "react";
import { art } from "./details";
import { Ornament } from "./Art";
import s from "./invitation.module.css";

export default function Opening({
  source,
  onOpen,
  onInteract,
}: {
  source: string | null;
  onOpen: () => void;
  onInteract: () => void;
}) {
  const [phase, setPhase] = useState<"closed" | "opening" | "leaving">("closed");
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const started = useRef(false);
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const done = useRef(false);
  useEffect(() => {
    setReady(true);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      clearTimeout(timer.current);
    };
  }, []);
  function open() {
    if (started.current) return;
    started.current = true;
    onInteract();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return onOpen();
    }
    if (!source) {
      setPhase("opening");
      timer.current = setTimeout(onOpen, 2650);
      return;
    }
    setPhase("opening");
    void video.current?.play().catch(finish);
    timer.current = setTimeout(finish, 9000);
  }
  function finish() {
    if (done.current) return;
    done.current = true;
    video.current?.pause();
    setPhase("leaving");
    // Replace the film with an exact captured frame of the real first page.
    // Then remove the overlay, so no empty or mismatched frame can appear.
    timer.current = setTimeout(onOpen, 650);
  }
  return (
    <section
      ref={root}
      className={s.opening}
      data-phase={phase}
      data-film={!!source}
      aria-label="Abertura do convite de Ana Carolina"
    >
      {source && (
        <video
          ref={video}
          className={s.openingVideo}
          src={source}
          poster="/convites/ana-carolina/abertura-primeiro-quadro.webp"
          muted
          playsInline
          preload="auto"
          aria-label="Animação de abertura dos 15 anos"
          onEnded={finish}
          onError={finish}
        />
      )}
      {source && (
        <picture
          className={s.openingFinalFrame}
          aria-hidden="true"
        >
          <source
            media="(min-width: 1101px)"
            srcSet="/convites/ana-carolina/primeira-pagina-desktop.webp"
          />
          <source
            media="(min-width: 701px)"
            srcSet="/convites/ana-carolina/primeira-pagina-tablet.webp"
          />
          <img
            src="/convites/ana-carolina/primeira-pagina-mobile.webp"
            alt=""
            decoding="sync"
          />
        </picture>
      )}
      {source && phase === "closed" && (
        <button
          type="button"
          className={s.openingFilmButton}
          disabled={!ready}
          onClick={open}
          aria-label="Toque no laço para abrir"
        >
          <span>Toque no laço para abrir</span>
        </button>
      )}
      {source && phase === "opening" && (
        <button
          type="button"
          className={s.skipOpening}
          onClick={finish}
        >
          Pular abertura
        </button>
      )}
      <div className={s.openingBackdrop} aria-hidden />
      <div className={s.openingBorder} aria-hidden />
      <div className={s.openingIdentity}>
        <p>Ana Carolina</p>
        <span>15 anos</span>
      </div>
      <div className={s.envelopeStage}>
        <img
          className={s.openEnvelope}
          src={art("envelope-aberto")}
          width="941"
          height="1672"
          alt=""
          aria-hidden
          decoding="async"
        />
        <div className={s.emergingPaper} aria-hidden>
          <span>AC</span>
          <p>Ana Carolina</p>
          <small>15 anos</small>
        </div>
        <button
          className={s.envelopeButton}
          type="button"
          onClick={open}
          disabled={!ready || phase !== "closed"}
          aria-label="Toque no laço para abrir"
        >
          <img
            src={art("envelope")}
            width="941"
            height="1672"
            alt="Envelope rosé com monograma AC e laço dourado"
            fetchPriority="high"
            decoding="async"
          />
          <span className={s.bowGlow} aria-hidden />
        </button>
        {phase === "opening" && (
          <>
            <div className={s.bowLeft} aria-hidden />
            <div className={s.bowRight} aria-hidden />
          </>
        )}
      </div>
      <div className={s.openingPrompt}>
        <p>
          {phase === "closed"
            ? "Toque no laço para abrir"
            : "Uma noite de encanto, sonhos e magia."}
        </p>
        <Ornament />
      </div>
      {phase === "opening" && !source && (
        <button type="button" className={s.skipOpening} onClick={onOpen}>
          Pular abertura
        </button>
      )}
      <div className={s.openingParticles} aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${15 + ((i * 13) % 72)}%`,
              top: `${18 + ((i * 19) % 64)}%`,
              animationDelay: `${i * -0.37}s`,
            }}
          />
        ))}
      </div>
    </section>
  );
}
