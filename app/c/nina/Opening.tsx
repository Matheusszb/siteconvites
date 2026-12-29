"use client";
import { playMedia, useOpeningGuard } from "@/app/invitation/playback";

import { useRef, useState, type ReactNode } from "react";
import { ChevronRight, Pointer, Volume2, VolumeX } from "lucide-react";
import { media } from "./details";
import s from "./nina.module.css";

export default function Opening({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"sealed" | "playing" | "blocked" | "open">("sealed");
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [finished, setFinished] = useState(false);
  const started = useRef(false);
  const film = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  useOpeningGuard(film, phase === "playing", enter);
  function enter() {
    if (!started.current) return;
    film.current?.pause();
    setPhase("open");
    requestAnimationFrame(() =>
      content.current?.focus({ preventScroll: true }),
    );
  }

  function playMusic() {
    if (audio.current)
      void playMedia(audio.current).catch(() => setPlaying(false));
  }

  function open() {
    if (started.current) return;
    started.current = true;
    playMusic();
    const video = film.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enter();
      return;
    }
    if (!video || video.error) {
      setPhase("blocked");
      return;
    }
    setPhase("playing");
    void playMedia(video).catch(() =>
      setPhase((current) => current === "playing" ? "blocked" : current),
    );
    requestAnimationFrame(() => skip.current?.focus({ preventScroll: true }));
  }

  return (
    <main className={s.invite} data-phase={phase}>
      <audio
        ref={audio}
        src={media + "/musica.mp3"}
        preload="metadata"
        loop
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {!finished && (
        <div
          className={s.intro}
          inert={phase === "open"}
          onTransitionEnd={(e) => {
            if (phase === "open" && e.target === e.currentTarget)
              setFinished(true);
          }}
        >
          <div className={s.frame}>
            <video
              ref={film}
              src={media + "/abertura.mp4?v=3"}
              preload="auto"
              playsInline
              muted
              poster={media + "/envelope.webp?v=3"}
              aria-hidden
              onEnded={enter}
              onError={enter}
            />
            {(phase === "sealed" || phase === "blocked") && (
              <button
                type="button"
                className={s.seal}
                onClick={phase === "blocked" ? enter : open}
                autoFocus={phase === "blocked"}
              >
                <img
                  src={media + "/envelope.webp?v=3"}
                  fetchPriority="high"
                  alt="Envelope branco com lacre azul da Nina"
                />
                <span className={s.pulse} />
                <span className={s.touch}>
                  <Pointer size={18} strokeWidth={1.5} aria-hidden />
                  {phase === "blocked" ? "Abrir convite" : "Toque para abrir"}
                </span>
              </button>
            )}
          </div>
          {phase === "playing" && (
            <button ref={skip} className={s.skip} onClick={enter}>
              Pular abertura <ChevronRight size={16} />
            </button>
          )}
        </div>
      )}
      {phase !== "sealed" && !failed && (
        <button
          className={s.sound}
          type="button"
          aria-label={playing ? "Pausar música" : "Tocar música"}
          onClick={() => (playing ? audio.current?.pause() : playMusic())}
        >
          {playing ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      )}
      <div
        ref={content}
        className={s.content}
        inert={phase !== "open"}
        tabIndex={-1}
      >
        {children}
      </div>
    </main>
  );
}
