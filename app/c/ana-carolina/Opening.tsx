"use client";
import { useEffect, useRef, useState } from "react";
import { art } from "./details";
import { Ornament } from "./Art";
import s from "./invitation.module.css";

export default function Opening({
  onOpen,
  onInteract,
}: {
  onOpen: () => void;
  onInteract: () => void;
}) {
  const [phase, setPhase] = useState("closed");
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const started = useRef(false);
  const root = useRef<HTMLElement>(null);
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
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen();
    setPhase("opening");
    // A fallback timer guarantees entry even if an animation is interrupted.
    timer.current = setTimeout(onOpen, 2650);
  }
  return (
    <section
      ref={root}
      className={s.opening}
      data-phase={phase}
      aria-label="Abertura do convite de Ana Carolina"
    >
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
      {phase === "opening" && (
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
