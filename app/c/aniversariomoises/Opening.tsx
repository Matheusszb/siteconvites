"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { art, media } from "@/convites/aniversariomoises/config";
import s from "./birthday.module.css";

type Phase = "sealed" | "loading" | "playing" | "bridge" | "leaving";
export default function Opening({
  onOpen,
  onInteract,
}: {
  onOpen: () => void;
  onInteract: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const finishing = useRef(false);
  const alive = useRef(true);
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
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
      document.body.style.overflow = previous;
    };
  }, []);

  async function finish(fallback = false) {
    if (finishing.current || !alive.current) return;
    finishing.current = true;
    started.current = true;
    video.current?.pause();
    setFailed(fallback);
    // Keep a real picture on screen while fonts and the invitation's first image decode.
    setPhase("bridge");
    const picture = document.querySelector<HTMLImageElement>(
      "[data-party-picture]",
    );
    await Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        picture?.decode() ?? Promise.resolve(),
      ]),
      delay(2500),
    ]);
    await delay(reduced() ? 40 : 650);
    if (!alive.current) return;
    setPhase("leaving");
    await delay(reduced() ? 40 : 1000);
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
    // Invoked in the tap handler so iOS permits inline playback.
    void video.current.play().catch(() => void finish(true));
  }

  useEffect(() => {
    if (phase !== "loading" && phase !== "playing") return;
    let last = -1,
      stalled = 0;
    const check = setInterval(() => {
      if (document.hidden || finishing.current) return;
      const time = video.current?.currentTime ?? 0;
      if (time > last) {
        last = time;
        stalled = 0;
      } else if (++stalled >= 8) void finish(true);
    }, 1000);
    return () => clearInterval(check);
    // finish is guarded by refs and uses the same mounted video throughout.
  }, [phase]);

  const bridging = phase === "bridge" || phase === "leaving";
  return (
    <div
      ref={layer}
      tabIndex={-1}
      className={s.opening}
      data-opening
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Convite de Moisés Alves"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onInteract();
          void finish(true);
        }
        if (e.key === "Tab") {
          const controls = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>(
              "button:not(:disabled)",
            ),
          );
          const first = controls[0],
            last = controls.at(-1);
          if (
            e.shiftKey &&
            (document.activeElement === first ||
              document.activeElement === e.currentTarget)
          ) {
            e.preventDefault();
            last?.focus();
          } else if (
            !e.shiftKey &&
            (document.activeElement === last ||
              document.activeElement === e.currentTarget)
          ) {
            e.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div className={s.doorStage}>
        <div className={s.doorImage}>
          <img
            src={art("portas-fechadas")}
            width="1051"
            height="1497"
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
          {phase === "sealed" && (
            <div className={s.instruction} aria-hidden="true">
              <span>VOCÊ É NOSSO CONVIDADO</span>
              <p>Toque no selo para entrar</p>
              <i />
            </div>
          )}
        </div>
        <img
          className={s.bridge}
          data-visible={bridging || undefined}
          src={art("portas-abertas")}
          alt=""
          width="1051"
          height="1497"
        />
        <video
          ref={video}
          className={s.film}
          data-visible={phase === "playing" || undefined}
          src={media("abertura.mp4")}
          poster={art("portas-fechadas")}
          preload="auto"
          playsInline
          muted
          disablePictureInPicture
          controls={false}
          onPlaying={() => {
            if (!finishing.current) setPhase("playing");
          }}
          onEnded={() => void finish()}
          onError={() => {
            if (started.current) void finish(true);
          }}
          aria-hidden="true"
        />
        {!failed && (
          <img
            className={s.lastFrame}
            data-visible={bridging || undefined}
            src={art("quadro-final")}
            width="720"
            height="1280"
            alt=""
          />
        )}
        {phase === "loading" && (
          <div className={s.loading} role="status">
            <LoaderCircle aria-hidden />
            Abrindo seu convite…
          </div>
        )}
      </div>
      <button
        type="button"
        className={s.skip}
        onClick={() => {
          onInteract();
          void finish(true);
        }}
        disabled={bridging}
      >
        Pular abertura <ArrowRight size={14} aria-hidden />
      </button>
    </div>
  );
}
