"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { asset, wedding } from "./details";
import s from "./opening.module.css";

type Phase =
  "closed" | "preparing" | "video" | "fallback" | "card" | "expand" | "reveal";
const duration = { fallback: 850, card: 1600, expand: 1200, reveal: 800 };
const closedImage = asset("envelope-fechado.webp");
const cardImage = asset("cartao.webp");
const openImage = asset("envelope-aberto.webp");

function preloadImage(src: string) {
  return new Promise<boolean>((resolve) => {
    const img = new Image();
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = img.onerror = null;
      resolve(ok);
    };
    const timer = setTimeout(() => done(false), 4500);
    img.onload = () => {
      if (img.decode)
        void img.decode().then(
          () => done(true),
          () => done(img.naturalWidth > 0),
        );
      else done(true);
    };
    img.onerror = () => done(false);
    img.src = src;
  });
}

export default function Opening({
  onStart,
  onComplete,
}: {
  onStart: () => void;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [presented, setPresented] = useState(false);
  const [finalSource, setFinalSource] = useState<string>(
    wedding.opening.lastFrame,
  );
  const [reduced, setReduced] = useState(false);
  const [scale, setScale] = useState(4);
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const current = useRef<Phase>("closed");
  const started = useRef(false),
    completed = useRef(false),
    mounted = useRef(true);
  const cardStarted = useRef(false);
  const failed = useRef(false),
    motionReduced = useRef(false);
  const ready = useRef<Promise<boolean[]> | null>(null);
  const images = useRef<boolean[]>([]);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastProgress = useRef(0);
  const frameCallback = useRef<number | null>(null);
  const change = useCallback((next: Phase) => {
    if (!mounted.current) return;
    if (next === "card") cardStarted.current = true;
    current.current = next;
    setPhase(next);
  }, []);

  const warmImages = useCallback(() => {
    ready.current ??= Promise.all(
      [
        closedImage,
        cardImage,
        wedding.opening.lastFrame,
        openImage,
        asset("fundo.webp"),
      ].map(preloadImage),
    ).then((loaded) => {
      images.current = loaded;
      return loaded;
    });
    return ready.current;
  }, []);

  const clearWatchdog = useCallback(() => {
    if (watchdog.current) clearTimeout(watchdog.current);
    watchdog.current = null;
  }, []);

  const fallback = useCallback(() => {
    if (!["video", "preparing"].includes(current.current)) return;
    clearWatchdog();
    video.current?.pause();
    failed.current = true;
    setPresented(false);
    setFinalSource(images.current[2] ? wedding.opening.lastFrame : openImage);
    change(
      !motionReduced.current &&
        images.current[1] &&
        (images.current[2] || images.current[3])
        ? "fallback"
        : "reveal",
    );
  }, [change, clearWatchdog]);

  const watchForStall = useCallback(() => {
    clearWatchdog();
    if (current.current !== "video") return;
    watchdog.current = setTimeout(() => {
      if (
        !document.hidden &&
        current.current === "video" &&
        Date.now() - lastProgress.current >= 7900
      )
        fallback();
    }, 8000);
  }, [clearWatchdog, fallback]);

  useEffect(() => {
    mounted.current = true;
    motionReduced.current = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setReduced(motionReduced.current);
    void warmImages();
    video.current?.setAttribute("webkit-playsinline", "true");
    const resize = () => {
      const box = scene.current?.getBoundingClientRect();
      if (box?.width && box.height)
        setScale(
          Math.max(
            innerWidth / (box.width * 0.82),
            innerHeight / (box.height * 0.82),
          ) * 1.12,
        );
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (scene.current) observer.observe(scene.current);
    const visibility = () => {
      if (!document.hidden) {
        lastProgress.current = Date.now();
        watchForStall();
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      mounted.current = false;
      observer.disconnect();
      clearWatchdog();
      document.removeEventListener("visibilitychange", visibility);
      if (frameCallback.current !== null)
        video.current?.cancelVideoFrameCallback?.(frameCallback.current);
    };
  }, [clearWatchdog, warmImages, watchForStall]);

  const advance = useCallback(() => {
    switch (current.current) {
      case "fallback":
        change("card");
        break;
      case "card":
        change(motionReduced.current ? "reveal" : "expand");
        break;
      case "expand":
        change("reveal");
        break;
      case "reveal":
        if (!completed.current) {
          completed.current = true;
          onComplete();
        }
        break;
    }
  }, [change, onComplete]);

  useEffect(() => {
    if (!["fallback", "card", "expand", "reveal"].includes(phase)) return;
    // CSS animation events drive normal transitions; this only guarantees an
    // escape when animations are disabled or a browser omits animationend.
    const delay = reduced
      ? 220
      : duration[phase as keyof typeof duration] + 140;
    const timer = setTimeout(advance, delay);
    return () => clearTimeout(timer);
  }, [phase, reduced, advance]);

  async function start() {
    if (started.current) return;
    started.current = true;
    onStart(); // Keep music playback inside the visitor's gesture on iOS.
    change("preparing");
    await warmImages();
    if (!mounted.current || current.current !== "preparing") return;
    if (!images.current[1]) {
      change("reveal");
      return;
    }
    if (failed.current || !video.current) {
      fallback();
      return;
    }
    change("video");
    lastProgress.current = Date.now();
    watchForStall();
    try {
      video.current.muted = true;
      await video.current.play();
    } catch {
      fallback();
    }
  }

  function firstFrame() {
    if (current.current !== "video") return;
    clearWatchdog();
    lastProgress.current = Date.now();
    const show = () => {
      if (mounted.current && current.current === "video") setPresented(true);
    };
    if (video.current?.requestVideoFrameCallback)
      frameCallback.current = video.current.requestVideoFrameCallback(show);
    else requestAnimationFrame(() => requestAnimationFrame(show));
  }

  function ended() {
    if (current.current !== "video") return;
    clearWatchdog();
    const el = video.current;
    el?.pause(); // Retain the last decoded frame. Never seek back to zero.
    if (!images.current[2] && el?.videoWidth) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = el.videoWidth;
        canvas.height = el.videoHeight;
        canvas.getContext("2d")?.drawImage(el, 0, 0);
        setFinalSource(canvas.toDataURL("image/webp", 0.92));
      } catch {
        setFinalSource(openImage);
      }
    }
    change("card"); // Only the real media ended event starts the card sequence.
  }

  const begun = phase !== "closed";
  const still = ["fallback", "card", "expand", "reveal"].includes(phase);
  return (
    <section
      className={s.opening}
      data-phase={phase}
      data-reduced={reduced}
      data-card={cardStarted.current}
      aria-label={`Abertura do convite de ${wedding.names.join(" e ")}`}
      aria-busy={phase === "preparing"}
      style={{ "--card-scale": scale } as CSSProperties}
      onAnimationEnd={(event) => {
        const wanted = {
          fallback: "fallbackOpen",
          card: "cardRise",
          expand: "cardZoom",
          reveal: "openingFade",
        }[current.current as keyof typeof duration];
        if (wanted && event.animationName.includes(wanted)) advance();
      }}
    >
      <img
        className={s.ambient}
        src={closedImage}
        width={941}
        height={1672}
        alt=""
        aria-hidden="true"
      />
      <div ref={scene} className={s.scene}>
        <div className={s.envelopePlane}>
          <video
            ref={video}
            className={s.video}
            src={wedding.opening.video}
            poster={closedImage}
            width={wedding.opening.width}
            height={wedding.opening.height}
            preload="auto"
            playsInline
            muted
            loop={false}
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
            aria-hidden="true"
            onPlaying={firstFrame}
            onEnded={ended}
            onWaiting={watchForStall}
            onStalled={watchForStall}
            onPause={() => {
              if (current.current === "video" && !video.current?.ended)
                watchForStall();
            }}
            onTimeUpdate={() => {
              lastProgress.current = Date.now();
              clearWatchdog();
              if ((video.current?.readyState ?? 0) < 3) watchForStall();
            }}
            onError={() => {
              failed.current = true;
              if (current.current === "video") fallback();
            }}
          />
          <img
            className={s.closedImage}
            data-covered={presented || still}
            src={closedImage}
            width={941}
            height={1672}
            fetchPriority="high"
            alt="Envelope perolado fechado, com lacre bordô e monograma G e I"
          />
          <img
            className={s.lastFrame}
            data-visible={still}
            src={finalSource}
            width={1080}
            height={1916}
            alt=""
            aria-hidden="true"
          />
          {phase === "fallback" && (
            <img
              className={s.fallbackFlap}
              src={closedImage}
              width={941}
              height={1672}
              alt=""
              aria-hidden="true"
            />
          )}
        </div>
        <div className={s.cardWindow} aria-hidden="true">
          <div className={s.cardMotion}>
            <div className={s.cardSurface}>
              <img src={cardImage} width={941} height={1672} alt="" />
              <span className={s.cardNames}>
                {wedding.names[0]}
                <br />
                <i>&</i>
                <br />
                {wedding.names[1]}
                <small>{wedding.shortDate}</small>
              </span>
            </div>
          </div>
        </div>
        <img
          className={s.frontPocket}
          data-visible={still}
          src={finalSource}
          width={1080}
          height={1916}
          alt=""
          aria-hidden="true"
        />
        <button
          className={s.openTrigger}
          type="button"
          aria-label="Toque no lacre para abrir o convite"
          onClick={start}
          disabled={begun}
        >
          <span className={s.instruction}>Toque para abrir</span>
        </button>
      </div>
      {begun && (
        <button
          type="button"
          className={s.skip}
          onClick={() => {
            clearWatchdog();
            video.current?.pause();
            change("reveal");
          }}
        >
          Pular abertura <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      )}
      {phase === "preparing" && (
        <span className={s.srOnly} role="status">
          Preparando a abertura do seu convite.
        </span>
      )}
      <noscript>Ative o JavaScript para abrir o convite interativo.</noscript>
    </section>
  );
}
