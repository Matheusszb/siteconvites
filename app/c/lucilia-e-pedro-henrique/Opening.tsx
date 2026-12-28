"use client";
import { playMedia } from "@/app/invitation/playback";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { asset, wedding } from "./details";
import s from "./wedding.module.css";
type Props = { onOpen: () => void; onStart: () => void };

function FilmOpening({
  onOpen,
  onStart,
  onFallback,
}: Props & { onFallback: (started: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const started = useRef(false),
    lastProgress = useRef(0),
    frameCallback = useRef<number | null>(null);
  const [phase, setPhase] = useState<"closed" | "playing" | "reveal">("closed");
  const [presented, setPresented] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) {
      if (el.showModal) el.showModal();
      else el.open = true;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const movie = video.current;
    // A preload can fail before React attaches the media error listener.
    if (movie?.error) onFallback(started.current);
    return () => {
      movie?.pause();
      if (frameCallback.current !== null)
        movie?.cancelVideoFrameCallback?.(frameCallback.current);
      document.body.style.overflow = previous;
    };
  }, [onFallback]);
  useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => {
      if (!document.hidden && Date.now() - lastProgress.current > 8000)
        onFallback(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, onFallback]);
  useEffect(() => {
    if (phase !== "reveal") return;
    const timer = setTimeout(
      () => {
        dialog.current?.close?.();
        onOpen();
      },
      reduced ? 160 : 700,
    );
    return () => clearTimeout(timer);
  }, [phase, reduced, onOpen]);
  function play() {
    if (started.current) return;
    started.current = true;
    lastProgress.current = Date.now();
    onStart();
    setPhase("playing");
    const movie = video.current;
    if (!movie) return onFallback(true);
    movie.muted = true;
    void playMedia(movie).catch(() => onFallback(true));
  }
  function showFrame() {
    const movie = video.current;
    if (movie?.requestVideoFrameCallback)
      frameCallback.current = movie.requestVideoFrameCallback(() =>
        setPresented(true),
      );
    else setPresented(true);
  }
  return (
    <dialog
      ref={dialog}
      className={`${s.opening} ${s.filmOpening} ${phase === "reveal" ? s.filmReveal : ""}`}
      aria-label={`Convite de casamento de ${wedding.couple}`}
      data-phase={phase}
      onCancel={(e) => {
        e.preventDefault();
        onOpen();
      }}
    >
      <div className={s.filmScene}>
        <video
          ref={video}
          className={presented ? s.filmPresented : ""}
          src={wedding.opening.video}
          poster={wedding.opening.poster}
          width={wedding.opening.width}
          height={wedding.opening.height}
          preload="auto"
          muted
          playsInline
          aria-hidden="true"
          onPlaying={showFrame}
          onTimeUpdate={() => {
            lastProgress.current = Date.now();
          }}
          onEnded={() => {
            video.current?.pause();
            setPhase("reveal");
          }}
          onError={() => onFallback(started.current)}
        />
        <Image
          className={`${s.filmPoster} ${presented ? s.filmPosterHidden : ""}`}
          src={wedding.opening.poster}
          alt="Envelope marfim com lacre dourado de Nossa Senhora, cercado de rosas brancas"
          fill
          sizes="(max-width:700px) 100vw, 565px"
          preload
        />
        <p className={s.filmCaption}>
          {wedding.couple}
          <span>{wedding.dateLabel}</span>
        </p>
        {phase === "closed" && (
          <button
            type="button"
            className={s.filmSeal}
            aria-label="Toque no lacre para abrir o convite"
            onClick={play}
          />
        )}
        {(phase === "closed" || !presented) && (
          <p className={s.filmHint} role="status">
            {phase === "closed"
              ? "Toque no lacre para abrir o convite"
              : "Preparando a abertura…"}
          </p>
        )}
      </div>
      {phase === "playing" && (
        <button
          type="button"
          className={s.filmSkip}
          onClick={() => {
            video.current?.pause();
            setPhase("reveal");
          }}
        >
          Pular animação
        </button>
      )}
    </dialog>
  );
}

function EnvelopeOpening({
  onOpen,
  onStart,
  autoStart = false,
}: {
  onOpen: () => void;
  onStart: () => void;
  autoStart?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opening, setOpening] = useState(autoStart);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) {
      if (el.showModal) el.showModal();
      else el.open = true;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(
      () => {
        dialog.current?.close?.();
        onOpen();
      },
      reduced ? 160 : 3300,
    );
    return () => clearTimeout(timer);
  }, [opening, onOpen, reduced]);
  return (
    <dialog
      ref={dialog}
      className={`${s.opening} ${opening ? s.openingActive : ""}`}
      aria-label={`Convite de casamento de ${wedding.couple}`}
      onCancel={(e) => {
        e.preventDefault();
        onOpen();
      }}
    >
      <div className={s.openingContent}>
        <p className={s.openingNames}>
          Lucília <span>&</span>
          <br />
          Pedro Henrique
        </p>
        <div className={s.envelopeStage}>
          <div className={s.envelopeBack} />
          <div className={s.invitationCard}>
            <Image
              src={asset("cartao.webp")}
              alt="Cartão do casamento de Lucília e Pedro Henrique, 17 de abril de 2027"
              fill
              sizes="500px"
            />
          </div>
          <div className={s.envelopePocket}>
            <Image
              className={s.envelopeBloom}
              src={asset("flores.webp")}
              alt=""
              width={1284}
              height={1198}
              sizes="180px"
            />
          </div>
          <div className={s.envelopeFlap} />
          <Image
            className={s.envelopeOriginal}
            src={asset("envelope.webp")}
            alt="Envelope azul-marinho com flores e lacre dourado LP"
            fill
            sizes="(max-width: 600px) 94vw, 570px"
            preload
          />
          <button
            type="button"
            className={s.seal}
            aria-label="Toque no lacre para abrir o convite"
            disabled={opening}
            onClick={() => {
              onStart();
              setOpening(true);
            }}
          >
            <span>LP</span>
          </button>
        </div>
        <p className={s.openingDate}>{wedding.shortDate}</p>
        <span className={s.goldLine} />
        <p className={s.openingHint} aria-live="polite">
          {opening
            ? "Um novo capítulo começa…"
            : "Toque no lacre para abrir o convite"}
        </p>
        {opening && (
          <button type="button" className={s.skip} onClick={onOpen}>
            Pular animação
          </button>
        )}
      </div>
    </dialog>
  );
}

export default function Opening(props: Props) {
  const [fallback, setFallback] = useState<boolean | null>(null);
  const fail = useCallback((started: boolean) => setFallback(started), []);
  return fallback === null ? (
    <FilmOpening {...props} onFallback={fail} />
  ) : (
    <EnvelopeOpening {...props} autoStart={fallback} />
  );
}
