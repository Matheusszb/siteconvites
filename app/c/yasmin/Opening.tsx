"use client";
import { useEffect, useRef, useState } from "react";
import { art } from "./details";
import s from "./yasmin.module.css";
export default function Opening({
  source,
  music,
  startMusic,
  onOpen,
}: {
  source: string | null;
  music: boolean;
  startMusic: () => void;
  onOpen: () => void;
}) {
  const [stage, setStage] = useState<
    "closed" | "opening" | "video" | "leaving"
  >("closed");
  const [blocked, setBlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const done = useRef(false);
  function finish() {
    if (done.current) return;
    done.current = true;
    video.current?.pause();
    setStage("leaving");
  }
  useEffect(() => {
    setReady(true);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(
      () => {
        if (source) {
          setStage("video");
          void video.current?.play().catch(() => setBlocked(true));
        } else finish();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 1900,
    );
    return () => clearTimeout(timer);
  }, [stage, source]);
  useEffect(() => {
    if (stage !== "leaving") return;
    const timer = setTimeout(
      onOpen,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 750,
    );
    return () => clearTimeout(timer);
  }, [stage, onOpen]);
  return (
    <section
      className={s.opening}
      data-stage={stage}
      aria-label="Abertura do convite de Yasmym"
    >
      <div className={s.envelope}>
        <img
          className={s.openEnvelope}
          src={art("convite-aberto")}
          width="941"
          height="1672"
          alt="Convite esmeralda de Yasmym, 15 anos, com as abas abertas"
          fetchPriority="high"
        />
        {["left", "right"].map((side) => (
          <img
            key={side}
            className={side === "left" ? s.leftFlap : s.rightFlap}
            src={art("envelope")}
            width="941"
            height="1672"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            draggable="false"
          />
        ))}
        {source && (
          <video
            ref={video}
            className={s.openingVideo}
            src={source}
            poster={art("convite-aberto")}
            muted={music}
            playsInline
            preload="auto"
            aria-label="Filme de abertura dos 15 anos"
            onEnded={finish}
            onError={finish}
          />
        )}
        {stage === "closed" && (
          <button
            className={s.bowTarget}
            type="button"
            disabled={!ready}
            onClick={() => {
              startMusic();
              setStage("opening");
              // Usa o gesto original também no Safari; as abas revelam o filme.
              if (source)
                void video.current?.play().catch(() => setBlocked(true));
            }}
          >
            <span>Toque no laço para abrir</span>
          </button>
        )}
        <div className={s.bowGlow} aria-hidden="true" />
      </div>
      {stage !== "closed" && stage !== "leaving" && (
        <div className={s.openingControls}>
          {blocked && (
            <button
              type="button"
              onClick={() => {
                void video.current
                  ?.play()
                  .then(() => setBlocked(false))
                  .catch(finish);
              }}
            >
              Reproduzir abertura
            </button>
          )}
          <button type="button" onClick={finish}>
            Pular abertura
          </button>
        </div>
      )}
    </section>
  );
}
