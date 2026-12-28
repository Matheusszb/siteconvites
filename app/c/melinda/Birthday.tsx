"use client";
import { useOpeningGuard } from "@/app/invitation/playback";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { REVEAL_MS, VIDEO_FIRST_FRAME, VIDEO_HOTSPOT } from "./details";
import s from "./melinda.module.css";

type Phase = "video" | "revealing" | "open";
type Rect = { left: number; top: number; width: number; height: number };

export default function Birthday({
  source,
  children,
  previewNotes,
}: {
  source: string | null;
  children: ReactNode;
  previewNotes?: ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>(source ? "video" : "open");
  const [blocked, setBlocked] = useState(false);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [hotspotVisible, setHotspotVisible] = useState(false);
  const [rect, setRect] = useState<Rect | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const main = useRef<HTMLElement>(null);
  const opened = useRef(!source);
  const playPending = useRef(false);
  const [starting, setStarting] = useState(false);

  const frameCallback = useRef<number | null>(null);
  const freezePoint = useRef({ x: "50%", y: "75%" });

  const open = useCallback((immediate = false) => {
    if (opened.current) return;
    opened.current = true;
    const v = video.current;
    if (v) {
      v.pause(); // Mantém o quadro atual. Nunca limpar src ou chamar load aqui.
      const bounds = v.getBoundingClientRect();
      const scale = Math.min(
        bounds.width / (v.videoWidth || 1080),
        bounds.height / (v.videoHeight || 1912),
      );
      const h = (v.videoHeight || 1912) * scale;
      freezePoint.current = {
        x: `${bounds.left + bounds.width / 2}px`,
        y: `${bounds.top + (bounds.height - h) / 2 + h * 0.91}px`,
      };
    }
    setPhase(
      immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "open"
        : "revealing",
    );
  }, []);

  const play = useCallback(
    async (withSound = false) => {
      const v = video.current;
      if (!v || opened.current || playPending.current) return;
      playPending.current = true;
      setStarting(true);
      if (withSound) v.muted = false;
      try {
        await v.play();
        // Uma reprodução pendente não pode reativar áudio depois de Pular vídeo.
        if (opened.current) v.pause();
        else setBlocked(false);
      } catch (error) {
        if (opened.current) return;
        if (error instanceof DOMException && error.name === "NotAllowedError")
          setBlocked(true);
        else if (!(
          error instanceof DOMException && error.name === "AbortError"
        )) {
          console.warn("[invitation]", {
            stage: "video",
            reason: "play_failed",
          });
          open(true);
        }
      } finally {
        setStarting(false);
        playPending.current = false;
      }
    },
    [open],
  );

  useEffect(() => {
    if (source) void play(true);
  }, [source, play]);
  useOpeningGuard(
    video,
    phase === "video" && !blocked && (starting || !paused),
    () => open(true),
  );

  useEffect(() => {
    if (phase !== "revealing") return;
    const timer = window.setTimeout(() => setPhase("open"), REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "open" && source)
      main.current
        ?.querySelector<HTMLElement>("h1")
        ?.focus({ preventScroll: true });
  }, [phase, source]);

  useEffect(() => {
    if (phase !== "video") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => {
    const v = video.current;
    if (!v || phase !== "video") return;
    const measure = () => {
      const { width, height } = v.getBoundingClientRect();
      if (!v.videoWidth || !v.videoHeight) return;
      const scale = Math.min(width / v.videoWidth, height / v.videoHeight);
      const w = v.videoWidth * scale,
        h = v.videoHeight * scale;
      // Coordenadas em relação ao conteúdo real, excluindo todas as faixas de contain.
      setRect({
        left: (width - w) / 2 + w * VIDEO_HOTSPOT.left,
        top: (height - h) / 2 + h * VIDEO_HOTSPOT.top,
        width: w * VIDEO_HOTSPOT.width,
        height: h * VIDEO_HOTSPOT.height,
      });
    };
    const observer = window.ResizeObserver ? new ResizeObserver(measure) : null;
    observer?.observe(v);
    v.addEventListener("loadedmetadata", measure);
    measure();
    // Sincroniza a área com o quadro apresentado, inclusive após seek/resize.
    const update = () =>
      setHotspotVisible(
        VIDEO_HOTSPOT.enabled &&
          v.currentTime >= VIDEO_HOTSPOT.start &&
          !v.ended,
      );
    const frame = (_now: number, metadata: VideoFrameCallbackMetadata) => {
      setHotspotVisible(
        VIDEO_HOTSPOT.enabled && metadata.mediaTime >= VIDEO_HOTSPOT.start,
      );
      frameCallback.current = v.requestVideoFrameCallback(frame);
    };
    if ("requestVideoFrameCallback" in v)
      frameCallback.current = v.requestVideoFrameCallback(frame);
    v.addEventListener("timeupdate", update);
    v.addEventListener("seeked", update);
    return () => {
      observer?.disconnect();
      v.removeEventListener("loadedmetadata", measure);
      v.removeEventListener("timeupdate", update);
      v.removeEventListener("seeked", update);
      if (frameCallback.current !== null)
        v.cancelVideoFrameCallback?.(frameCallback.current);
    };
  }, [phase]);

  return (
    <div className={s.experience} data-phase={phase}>
      <main
        ref={main}
        className={s.scene}
        inert={phase !== "open"}
        aria-hidden={phase !== "open"}
        aria-labelledby="melinda-name"
      >
        {children}
      </main>
      {phase !== "open" && source ? (
        <section
          className={s.opening}
          aria-label="Vídeo de abertura do convite da Melinda"
          inert={phase !== "video"}
          aria-hidden={phase !== "video"}
        >
          <video
            ref={video}
            className={s.video}
            src={source}
            poster={VIDEO_FIRST_FRAME}
            preload="auto"
            playsInline
            aria-label="Abertura da festa da Melinda, 4 anos"
            onPlay={() => {
              if (opened.current) video.current?.pause();
              else {
                setPaused(false);
                setBlocked(false);
              }
            }}
            onPause={() => setPaused(true)}
            onVolumeChange={() => setMuted(video.current?.muted ?? false)}
            onEnded={() => open()}
            onError={() => {
              console.warn("[invitation]", {
                stage: "video",
                reason: "load_failed",
              });
              open(true);
            }}
          />
          {blocked ? (
            <button
              className={s.play}
              type="button"
              onClick={() => void play(true)}
            >
              <span aria-hidden="true">▶</span>Reproduzir com som
            </button>
          ) : null}
          {hotspotVisible && rect ? (
            <button
              type="button"
              className={s.hotspot}
              style={rect}
              aria-label="Abrir o convite"
              onClick={() => open()}
            />
          ) : null}
          <div className={s.controls}>
            {!blocked ? (
              <button
                type="button"
                onClick={() => {
                  if (paused) void play();
                  else video.current?.pause();
                }}
                aria-label={paused ? "Retomar vídeo" : "Pausar vídeo"}
              >
                {paused ? "Retomar" : "Pausar"}
              </button>
            ) : null}
            <button
              type="button"
              aria-label={muted ? "Ativar som" : "Silenciar vídeo"}
              aria-pressed={muted}
              onClick={() => {
                if (video.current) video.current.muted = !video.current.muted;
              }}
            >
              {muted ? "Ativar som" : "Silenciar"}
            </button>
            <button type="button" onClick={() => open()}>
              Pular vídeo <span aria-hidden="true">›</span>
            </button>
          </div>
        </section>
      ) : null}
      {phase === "revealing" ? (
        <div
          className={s.glow}
          style={{ left: freezePoint.current.x, top: freezePoint.current.y }}
          aria-hidden="true"
        />
      ) : null}
      {phase === "open" ? previewNotes : null}
    </div>
  );
}
