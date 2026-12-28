"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Music2, Pause, Sparkles } from "lucide-react";
import Opening from "./Opening";
import s from "./invitation.module.css";

export default function Experience({
  children,
  music,
  opening = null,
}: {
  children: ReactNode;
  music: string | null;
  opening?: string | null;
}) {
  const [opened, setOpened] = useState(false);
  const [effects, setEffects] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const wanted = useRef(true);
  const pending = useRef(false);
  const open = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOpened(true);
  }, []);
  const play = useCallback(async () => {
    if (
      !audio.current ||
      !wanted.current ||
      pending.current ||
      !audio.current.paused
    )
      return;
    pending.current = true;
    try {
      await audio.current.play();
      if (!wanted.current) audio.current.pause();
      setMusicError(false);
    } catch {
      setMusicError(true);
    } finally {
      pending.current = false;
    }
  }, []);
  useEffect(() => {
    if (!opened) return;
    root.current
      ?.querySelector<HTMLHeadingElement>("h1")
      ?.focus({ preventScroll: true });
  }, [opened]);
  useEffect(() => {
    const picture = root.current?.querySelector<HTMLElement>("[data-parallax]");
    if (!opened || !effects || !picture) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = picture.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight || preference.matches)
        return;
      const offset = Math.max(
        -10,
        Math.min(10, (rect.top + rect.height / 2 - innerHeight / 2) * -0.018),
      );
      picture.style.setProperty("--castle-shift", `${offset}px`);
    };
    const scroll = () => {
      if (!frame && !preference.matches) frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      picture.style.removeProperty("--castle-shift");
    };
  }, [opened, effects]);
  useEffect(() => {
    const node = root.current;
    if (!opened || !node || !effects || !window.IntersectionObserver) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const update = () => {
      observer?.disconnect();
      node.dataset.enhanced = String(!preference.matches);
      if (preference.matches) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              (entry.target as HTMLElement).dataset.visible = "true";
              observer?.unobserve(entry.target);
            }
        },
        { threshold: 0.08 },
      );
      for (const element of node.querySelectorAll<HTMLElement>(
        "[data-reveal]",
      )) {
        if (element.getBoundingClientRect().top < innerHeight)
          element.dataset.visible = "true";
        observer.observe(element);
      }
    };
    update();
    preference.addEventListener?.("change", update);
    return () => {
      observer?.disconnect();
      preference.removeEventListener?.("change", update);
      node.dataset.enhanced = "false";
    };
  }, [opened, effects]);
  return (
    <div
      ref={root}
      className={s.page}
      data-open={opened}
      data-effects={effects ? "on" : "off"}
    >
      {music && (
        <audio
          ref={audio}
          src={music}
          preload="none"
          loop
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setMusicError(true);
            setPlaying(false);
          }}
        />
      )}
      <div className={s.content} inert={!opened} aria-hidden={!opened}>
        {children}
      </div>
      {(opened || music) && (
        <div className={s.controls}>
          {music && (
            <button
              type="button"
              aria-label={playing ? "Pausar música" : "Tocar música"}
              aria-pressed={playing}
              onClick={() => {
                wanted.current = !playing;
                if (playing) audio.current?.pause();
                else void play();
              }}
            >
              {playing ? (
                <Pause size={17} aria-hidden />
              ) : (
                <Music2 size={17} aria-hidden />
              )}
              <span>{playing ? "Pausar música" : "Música"}</span>
            </button>
          )}
          {opened && (
            <button
              type="button"
              aria-label={effects ? "Pausar efeitos" : "Retomar efeitos"}
              aria-pressed={effects}
              onClick={() => setEffects(!effects)}
            >
              <Sparkles size={17} aria-hidden />
            </button>
          )}
        </div>
      )}
      {musicError && (
        <p className={s.musicError} role="status">
          Toque em Música para tentar reproduzir novamente.
        </p>
      )}
      {!opened && (
        <Opening
          source={opening}
          onOpen={open}
          onInteract={() => {
            if (music) void play();
          }}
        />
      )}
    </div>
  );
}
