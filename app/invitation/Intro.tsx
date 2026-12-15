"use client";
import { useEffect, useRef, useState } from "react";
import { Music, VolumeOff } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
type Props = { poster?: string; video?: string; music?: string };
export default function Intro({ poster, video, music }: Props) {
  const [open, set] = useState(Boolean(poster && video)),
    [playing, play] = useState(false),
    [sound, toggle] = useState(false),
    [failed, fail] = useState(false);
  const movie = useRef<HTMLVideoElement>(null),
    song = useRef<HTMLAudioElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    gesture = useRef(false),
    reduced = useReducedMotion();
  function finish() {
    movie.current?.pause();
    set(false);
    if (gesture.current) song.current?.play().catch(() => {});
  }
  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    if (movie.current?.error) {
      set(false);
      return;
    }
    const image = new Image();
    image.onerror = () => {
      if (!gesture.current) set(false);
    };
    if (poster) image.src = poster;
    const t = setTimeout(() => {
      if (movie.current?.readyState === 0) set(false);
    }, 12000);
    return () => {
      image.onerror = null;
      clearTimeout(t);
    };
  }, [open, poster]);
  useEffect(() => {
    if (!playing || !open) return;
    const timer = setInterval(() => {
      if (movie.current?.readyState && movie.current.readyState < 3) finish();
    }, 12000);
    return () => clearInterval(timer);
  }, [playing, open]);
  return (
    <>
      {music && !failed && (
        <>
          <audio
            ref={song}
            src={music}
            preload="none"
            loop
            onPlay={() => toggle(true)}
            onPause={() => toggle(false)}
            onError={() => fail(true)}
          />
          {!open && (
            <button
              className="sound"
              aria-label={sound ? "Pausar música" : "Tocar música"}
              onClick={() =>
                sound
                  ? song.current?.pause()
                  : song.current?.play().catch(() => fail(true))
              }
            >
              {sound ? <VolumeOff /> : <Music />}
            </button>
          )}
        </>
      )}
      <AnimatePresence>
        {open && (
          <motion.dialog
            ref={dialog}
            onCancel={finish}
            aria-label="Introdução"
            className="intro"
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.65 }}
          >
            <video
              playsInline
              ref={movie}
              src={video}
              poster={poster}
              preload="metadata"
              onError={finish}
              onEnded={finish}
            />
            {!playing && (
              <button
                className="touch"
                onClick={() => {
                  gesture.current = true;
                  play(true);
                  movie.current?.play().catch(finish);
                }}
              >
                Toque para abrir
              </button>
            )}
            <button
              className="skip"
              onClick={() => {
                gesture.current = true;
                finish();
              }}
            >
              Pular introdução
            </button>
          </motion.dialog>
        )}
      </AnimatePresence>
    </>
  );
}
