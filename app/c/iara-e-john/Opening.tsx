"use client";
import { playMedia } from "@/app/invitation/playback";
import { useRef, useEffect, useState } from "react";
import { SkipForward } from "lucide-react";
import { media } from "./details";
import s from "./style.module.css";

export function Ornament() {
  return (
    <svg
      className={s.line}
      viewBox="0 0 300 32"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(300) scale(-1 1)" : ""}>
          <path d="M0 16h89c18 0 32-19 45-9 10 8-6 17-9 8-2-6 6-6 6-2M71 16c40 0 47 22 72 5M93 16q22-1 27-12" />
          <path
            fill="currentColor"
            d="M85 16l5 -3 6 3-6 3zM102 14q7-8 15-8-4 7-15 8M105 19q12 1 15 8-10 0-15-8"
          />
        </g>
      ))}
      <path
        fill="currentColor"
        d="M150 25C128 12 145 4 150 13C155 4 172 12 150 25Z"
      />
    </svg>
  );
}

export type Phase = "sealed" | "playing" | "open";
type Props = { phase: Phase; start: () => void; done: () => void };

export default function Opening({ phase, start, done }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const [visible, reveal] = useState(false);
  const [dismissed, dismiss] = useState(false);
  const [waiting, buffer] = useState(false);
  useEffect(() => {
    if (phase === "sealed") return;
    if (phase === "open") {
      video.current?.pause();
      const timer = window.setTimeout(() => dismiss(true), 550);
      return () => clearTimeout(timer);
    }
    // Em caso de rede lenta ou de travamento, liberar o convite sem reiniciar o filme.
    const timer = window.setTimeout(done, waiting || !visible ? 9000 : 15000);
    return () => clearTimeout(timer);
  }, [phase, visible, waiting, done]);
  function begin() {
    if (started.current) return;
    started.current = true;
    start();
    const film = video.current;
    if (!film || film.error) {
      done();
      return;
    }
    film.muted = true;
    void playMedia(film).catch(done);
  }
  if (dismissed) return null;
  return (
    <section
      className={s.envelope}
      data-phase={phase}
      aria-label="Convite de casamento"
      aria-hidden={phase === "open"}
      inert={phase === "open"}
    >
      <div className={s.sheet}>
        <div className={s.artwork}>
          <img
            className={s.paper}
            src={media + "envelope.webp"}
            width={941}
            height={1672}
            fetchPriority="high"
            alt="Envelope marfim com renda e lacre dourado de Iara e John"
          />
          <video
            ref={video}
            src={media + "abertura.mp4"}
            className={s.film}
            data-visible={visible}
            muted
            playsInline
            disablePictureInPicture
            preload="none"
            aria-label="Abertura do convite de casamento"
            onPlaying={() => {
              reveal(true);
              buffer(false);
            }}
            onWaiting={() => buffer(true)}
            onError={() => {
              if (started.current) done();
            }}
            onEnded={done}
          />
          {phase === "sealed" && (
            <button
              type="button"
              aria-label="Toque no lacre para abrir o convite"
              className={s.seal}
              onClick={begin}
            >
              <span>Toque no lacre para abrir o convite</span>
            </button>
          )}
        </div>
      </div>
      {phase === "playing" && (
        <button className={s.skip} type="button" onClick={done}>
          Pular abertura
          <SkipForward size={15} strokeWidth={1.4} />
        </button>
      )}
    </section>
  );
}
