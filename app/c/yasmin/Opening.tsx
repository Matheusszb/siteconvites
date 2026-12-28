"use client";
import { playMedia, useOpeningGuard } from "@/app/invitation/playback";
import { useCallback, useEffect, useRef, useState } from "react";
import { art } from "./details";
import s from "./yasmin.module.css";
export default function Opening({
  source,
  startMusic,
  onOpen,
}: {
  source: string | null;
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
  const playPending = useRef(false);
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    // Preserva o quadro atual durante a dissolução; nunca reinicia a mídia.
    video.current?.pause();
    window.scrollTo(0, 0);
    setStage("leaving");
  }, []);
  useOpeningGuard(video, stage === "video" && !blocked, finish);

  const playVideo = useCallback(async () => {
    const element = video.current;
    if (!element || done.current || playPending.current) return;
    playPending.current = true;
    try {
      await playMedia(element);
      if (done.current) element.pause();
      else setBlocked(false);
    } catch (error) {
      if (done.current) return;
      if (error instanceof DOMException && error.name === "NotAllowedError")
        setBlocked(true);
      else if (!(error instanceof DOMException && error.name === "AbortError"))
        finish();
    } finally {
      playPending.current = false;
    }
  }, [finish]);
  useEffect(() => {
    setReady(true);
    const old = document.body.style.overflow;
    const oldPadding = document.body.style.paddingRight;
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    const padding =
      parseFloat(getComputedStyle(document.body).paddingRight) || 0;
    document.body.style.overflow = "hidden";
    if (gutter > 0) document.body.style.paddingRight = `${padding + gutter}px`;
    // Um erro do preload pode ter ocorrido antes da hidratação do React.
    if (video.current?.error) finish();
    return () => {
      document.body.style.overflow = old;
      document.body.style.paddingRight = oldPadding;
    };
  }, [finish]);
  useEffect(() => {
    if (stage !== "opening" || source) return;
    const timer = setTimeout(
      () => {
        finish();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 1900,
    );
    return () => clearTimeout(timer);
  }, [stage, source, finish]);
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
      data-film={!!source}
      aria-label="Abertura do convite de Yasmym"
    >
      <div className={s.envelope}>
        <img
          className={s.openEnvelope}
          src={art(source ? "primeiro-quadro" : "convite-aberto")}
          width="941"
          height="1672"
          alt={
            source
              ? "Envelope esmeralda com laço dourado do convite de Yasmym"
              : "Convite esmeralda de Yasmym, 15 anos, com as abas abertas"
          }
          fetchPriority="high"
        />
        {!source &&
          ["left", "right"].map((side) => (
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
            poster={art("primeiro-quadro")}
            muted
            playsInline
            preload="auto"
            aria-label="Filme de abertura dos 15 anos"
            onEnded={finish}
            onError={finish}
            onPlaying={() => {
              if (done.current) video.current?.pause();
            }}
          />
        )}
        {stage === "closed" && (
          <button
            className={s.bowTarget}
            type="button"
            disabled={!ready}
            onClick={() => {
              startMusic();
              setStage(source ? "video" : "opening");
              // O filme já contém o laço e as abas; não repete a animação CSS.
              if (source) void playVideo();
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
                void playVideo();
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
