"use client";
import { playMedia } from "@/app/invitation/playback";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Music2, Pause, Pointer } from "lucide-react";
import { preload } from "react-dom";
import s from "./wedding.module.css";

type Phase = "sealed" | "playing" | "unfold" | "fade" | "open";

function Soundtrack({
  src,
  audio,
  chosen,
}: {
  src: string;
  audio: RefObject<HTMLAudioElement | null>;
  chosen: RefObject<boolean>;
}) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function start() {
      const song = audio.current;
      if (chosen.current || !song?.paused) return;
      // A blocked autoplay attempt is expected on some browsers.
      // Keep the same track ready for the first permitted interaction.
      void playMedia(song).catch(() => {});
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Enter" || event.key === " ") start();
    }
    start();
    document.addEventListener("click", start);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", start);
      document.removeEventListener("keydown", key);
    };
  }, [audio, chosen]);
  return (
    <>
      <audio
        ref={audio}
        loop
        preload="metadata"
        src={src}
        onPlaying={() => {
          setPlaying(true);
          setFailed(false);
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      <button
        type="button"
        className={s.sound}
        aria-label={playing ? "Pausar música" : "Tocar música"}
        onClick={() => {
          chosen.current = true;
          const song = audio.current;
          if (!song) return;
          if (song.paused) {
            if (song.error) song.load();
            void playMedia(song).catch(() => {
              setPlaying(false);
              setFailed(true);
            });
          } else song.pause();
        }}
      >
        {playing ? <Pause size={20} /> : <Music2 size={22} />}
      </button>
      {failed && (
        <p role="status" className={s.soundFeedback}>
          Não foi possível tocar a música. Toque na nota musical para tentar
          novamente.
        </p>
      )}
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
  const song = useRef<HTMLAudioElement>(null);
  const soundChosen = useRef(false);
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
    // Start within the guest's tap so mobile browsers can authorize audio.
    if (!soundChosen.current && song.current?.paused)
      void playMedia(song.current).catch(() => {
        /* The music button remains available. */
      });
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
    playMedia(v).catch(() =>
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
      <Soundtrack
        src={folder + "musica.mp3"}
        audio={song}
        chosen={soundChosen}
      />
      <main ref={content} inert={!open} tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
