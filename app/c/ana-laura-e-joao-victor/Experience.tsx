"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Music2, Pause, Pointer } from "lucide-react";
import { preload } from "react-dom";
import s from "./wedding.module.css";

type Phase = "sealed" | "playing" | "unfold" | "fade" | "open";

function Soundtrack({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <>
      <audio
        ref={audio}
        loop
        preload="none"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className={s.sound}
        aria-label={playing ? "Pausar música" : "Tocar música"}
        onClick={() => {
          const song = audio.current;
          if (!song) return;
          if (song.paused) void song.play().catch(() => setPlaying(false));
          else song.pause();
        }}
      >
        {playing ? <Pause size={20} /> : <Music2 size={22} />}
      </button>
    </>
  );
}

function useReveals(root: React.RefObject<HTMLElement | null>, open: boolean) {
  useEffect(() => {
    if (!open || !root.current || !("IntersectionObserver" in window)) return;
    const photos = root.current.querySelectorAll<HTMLElement>("[data-photo]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-waiting");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px 5% 0px" },
    );
    for (const photo of photos) {
      if (photo.getBoundingClientRect().top > window.innerHeight) {
        photo.dataset.waiting = "";
        observer.observe(photo);
      }
    }
    return () => observer.disconnect();
  }, [open, root]);
}

export default function Experience({
  date,
  video,
  folder,
  children,
  skip,
}: {
  date: string;
  video?: string;
  folder: string;
  children: ReactNode;
  skip: boolean;
}) {
  const [phase, setPhase] = useState<Phase>(skip ? "open" : "sealed");
  const [visible, showVideo] = useState(false);
  const movie = useRef<HTMLVideoElement>(null);
  const content = useRef<HTMLElement>(null);
  const open = phase === "open";
  const playing = phase === "playing";
  if (!skip)
    preload(folder + "envelope-fechado.webp", {
      as: "image",
      fetchPriority: "high",
    });
  useReveals(content, open);

  useEffect(() => {
    if (phase === "sealed") {
      window.scrollTo(0, 0);
      return;
    }
    if (phase === "open") {
      if (!skip) content.current?.focus({ preventScroll: true });
      return;
    }
    if (playing) {
      const v = movie.current!;
      let lastTime = -1;
      const watch = setInterval(() => {
        if (document.hidden) return;
        if (v.currentTime === lastTime) setPhase("unfold");
        lastTime = v.currentTime;
      }, 3000);
      return () => {
        clearInterval(watch);
        v.pause();
      };
    }
    const id = setTimeout(
      () => setPhase("open"),
      phase === "fade" ? 760 : 1600,
    );
    return () => clearTimeout(id);
  }, [phase, playing, skip]);

  function begin() {
    if (phase !== "sealed") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("open");
      return;
    }
    const v = movie.current;
    if (!v || v.error) {
      setPhase("unfold");
      return;
    }
    setPhase("playing");
    v.play().catch(() =>
      setPhase((current) => (current === "playing" ? "unfold" : current)),
    );
  }

  return (
    <div
      className={s.root}
      data-phase={phase}
      data-video-visible={visible || undefined}
    >
      {!open && (
        <div className={s.cover}>
          <div className={s.stationery}>
            <div className={s.envelope}>
              <div className={s.base} />
              <div className={s.lining} />
              <div className={s.flap}>
                <div className={s.names}>
                  Ana Laura <span>&amp;</span> João Victor
                </div>
                <div className={s.stampDate}>{date}</div>
              </div>
              <button
                className={s.seal}
                type="button"
                aria-label="Toque no lacre para abrir"
                onClick={begin}
                disabled={phase !== "sealed"}
              >
                <span className={s.instruction}>
                  <Pointer aria-hidden="true" strokeWidth={1.2} />
                  Toque no lacre para abrir
                </span>
              </button>
            </div>
          </div>
          {video && (
            <video
              ref={movie}
              className={s.film}
              style={{
                opacity: visible && (playing || phase === "fade") ? 1 : 0,
              }}
              src={video}
              playsInline
              muted
              preload="metadata"
              disablePictureInPicture
              onPlaying={(event) => {
                const video = event.currentTarget;
                if (typeof video.requestVideoFrameCallback === "function")
                  video.requestVideoFrameCallback(() => showVideo(true));
                else showVideo(true);
              }}
              onEnded={() => setPhase("fade")}
              onError={() =>
                setPhase((current) =>
                  current === "playing" ? "unfold" : current,
                )
              }
            />
          )}
          {playing && (
            <button
              className={s.skip}
              type="button"
              onClick={() => setPhase("fade")}
            >
              Pular abertura
            </button>
          )}
        </div>
      )}
      <Soundtrack src={folder + "musica.mp3"} />
      <main ref={content} inert={!open} tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
