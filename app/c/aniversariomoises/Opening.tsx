"use client";
import { playMedia } from "@/app/invitation/playback";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { art, media, event } from "@/convites/aniversariomoises/config";
import s from "./birthday.module.css";
import FrameBrand from "./FrameBrand";

type Phase =
  "sealed" | "loading" | "playing" | "preparing" | "bridge" | "revealing";
export default function Opening({
  onOpen,
  onReveal,
  onInteract,
  sound,
}: {
  onOpen: () => void;
  onReveal: (fallback: boolean) => void;
  onInteract: () => void;
  sound?: ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [hasFrame, setHasFrame] = useState(false),
    [fallback, setFallback] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    layer = useRef<HTMLDivElement>(null);
  const started = useRef(false),
    finishing = useRef(false),
    alive = useRef(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function delay(ms: number) {
    return new Promise<void>((resolve) => {
      timers.current.push(setTimeout(resolve, ms));
    });
  }
  useEffect(() => {
    alive.current = true;
    layer.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
      document.body.style.overflow = previous;
    };
  }, []);
  async function finish(useFallback = false) {
    if (finishing.current || !alive.current) return;
    finishing.current = true;
    started.current = true;
    video.current?.pause();
    setPhase("preparing");
    // Keep the visible video frame until its matching landing image is decoded.
    await Promise.race([
      Promise.allSettled([
        document.fonts?.ready,
        ...Array.from(
          document.querySelectorAll<HTMLImageElement>("[data-landing-frame]"),
          (img) => img.decode?.(),
        ),
      ]),
      delay(2000),
    ]);
    if (!alive.current) return;
    if (useFallback) {
      setFallback(true);
      setPhase("bridge");
      await delay(reduced() ? 0 : 380);
    }
    if (!alive.current) return;
    // Text enters over the same frame before the overlay disappears.
    onReveal(useFallback);
    setPhase("revealing");
    await delay(reduced() ? 20 : 850);
    if (alive.current) onOpen();
  }
  function begin() {
    if (started.current || finishing.current) return;
    started.current = true;
    onInteract();
    if (reduced() || !video.current || video.current.error) {
      void finish(true);
      return;
    }
    setPhase("loading");
    void playMedia(video.current).catch(() => void finish(true));
  }
  useEffect(() => {
    if (phase !== "loading" && phase !== "playing") return;
    let last = -1,
      stalled = 0;
    const timer = setInterval(() => {
      if (document.hidden || finishing.current) return;
      const time = video.current?.currentTime ?? 0;
      if (time > last) {
        last = time;
        stalled = 0;
      } else if (++stalled >= 7) void finish(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);
  return (
    <div
      ref={layer}
      tabIndex={-1}
      className={s.opening}
      data-opening
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label={`Convite de ${event.name}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onInteract();
          void finish(true);
        }
        if (e.key !== "Tab") return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>(
            "button:not(:disabled)",
          ),
        );
        const first = controls[0],
          last = controls.at(-1),
          active = document.activeElement;
        if (!first) {
          e.preventDefault();
          return;
        }
        if (e.shiftKey && (active === first || active === e.currentTarget)) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (active === last || active === e.currentTarget)
        ) {
          e.preventDefault();
          first.focus();
        }
      }}
    >
      <div className={s.cinema}>
        <div className={s.doorImage}>
          <img
            src={art("primeiro-quadro")}
            width="720"
            height="1280"
            alt="Portas pretas e douradas com selo MA"
            fetchPriority="high"
          />
          <button
            className={s.seal}
            disabled={phase !== "sealed"}
            aria-label="Toque no selo para entrar"
            onClick={begin}
          >
            <span className={s.srOnly}>Abrir convite</span>
          </button>
          <div
            className={s.instruction}
            data-hidden={phase !== "sealed" || undefined}
            aria-hidden="true"
          >
            <span>
              {event.name.toLocaleUpperCase("pt-BR")} · {event.age} ANOS
            </span>
            <p>Toque no selo para entrar</p>
            <i />
          </div>
        </div>
        <video
          ref={video}
          className={s.film}
          data-visible={hasFrame || undefined}
          src={media("abertura.mp4")}
          poster={art("primeiro-quadro")}
          preload="auto"
          playsInline
          muted
          disablePictureInPicture
          controls={false}
          onPlaying={() => {
            if (!finishing.current) {
              setHasFrame(true);
              setPhase("playing");
            }
          }}
          onEnded={() => void finish()}
          onError={() => {
            if (started.current) void finish(true);
          }}
          aria-hidden="true"
        />
        <img
          data-landing-frame
          className={s.bridge}
          data-visible={fallback || undefined}
          src={art("portas-abertas")}
          width="1051"
          height="1497"
          alt=""
        />
        <FrameBrand />
        {phase === "loading" && (
          <div className={s.loading} role="status">
            <LoaderCircle size={16} aria-hidden />
            Abrindo seu convite…
          </div>
        )}
      </div>
      {phase !== "sealed" && <div className={s.introSound}>{sound}</div>}
      <button
        type="button"
        className={s.skip}
        onClick={() => {
          onInteract();
          void finish(true);
        }}
        disabled={finishing.current}
      >
        Pular abertura <ArrowRight size={14} aria-hidden />
      </button>
    </div>
  );
}
