"use client";
import { playMedia } from "@/app/invitation/playback";
import { useEffect, useRef, useState } from "react";
import { Music, VolumeOff } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type Props = {
  poster?: string;
  video?: string;
  music?: string;
  demo?: boolean;
};
async function readyForReveal() {
  const images = Array.from(
    document.querySelectorAll<HTMLImageElement>("[data-cover] img"),
  );
  const ready = Promise.allSettled([
    document.fonts?.ready,
    ...images.map((i) => i.decode?.()),
  ]);
  await Promise.race([
    ready,
    new Promise((resolve) => setTimeout(resolve, 4500)),
  ]);
  await Promise.race([
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    ),
    new Promise((resolve) => setTimeout(resolve, 300)),
  ]);
}
export default function Intro({ poster, video, music, demo }: Props) {
  const [open, setOpen] = useState(Boolean(poster));
  const [started, start] = useState(false),
    [visible, showVideo] = useState(false);
  const [sound, setSound] = useState(false),
    [failed, fail] = useState(false);
  const startedRef = useRef(false),
    finishing = useRef(false);
  const movie = useRef<HTMLVideoElement>(null),
    song = useRef<HTMLAudioElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  function playMusic() {
    if (song.current) void playMedia(song.current).catch(() => setSound(false));
  }
  async function finish() {
    if (finishing.current) return;
    finishing.current = true;
    movie.current?.pause();
    if (startedRef.current) playMusic();
    await readyForReveal();
    setOpen(false);
  }
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (d.showModal) {
      d.close();
      d.showModal();
    }
    window.scrollTo(0, 0);
    return () => d.close?.();
  }, []);
  useEffect(() => {
    if (!started || !open || !video) return;
    let lastTime = -1,
      stalled = 0;
    const t = setInterval(() => {
      const v = movie.current;
      if (!v || document.hidden || finishing.current) return;
      if (v.currentTime > lastTime) {
        lastTime = v.currentTime;
        stalled = 0;
      } else if (++stalled >= 10) void finish();
    }, 1000);
    return () => clearInterval(t);
  }, [started, open, video]);
  function begin() {
    if (startedRef.current || finishing.current) return;
    startedRef.current = true;
    const v = movie.current;
    if (!v || v.error) {
      void finish();
      return;
    }
    start(true);
    playMedia(v).catch(() => void finish());
  }
  function skip() {
    startedRef.current = true;
    void finish();
  }
  return (
    <>
      {music && !failed && (
        <>
          <audio
            src={music}
            ref={song}
            preload="none"
            loop
            onPlay={() => setSound(true)}
            onPause={() => setSound(false)}
            onError={() => fail(true)}
          />
          {!open && (
            <button
              data-music
              className="sound"
              aria-label={sound ? "Pausar música" : "Tocar música"}
              onClick={() => (sound ? song.current?.pause() : playMusic())}
            >
              {sound ? <VolumeOff /> : <Music />}
            </button>
          )}
        </>
      )}
      <AnimatePresence>
        {poster && open && (
          <motion.dialog
            open
            data-intro
            className="intro"
            ref={dialog}
            onCancel={(e) => {
              e.preventDefault();
              skip();
            }}
            aria-label="Abertura do convite"
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.62, ease: "easeInOut" }}
          >
            <div data-media>
              {video && (
                <video
                  ref={movie}
                  src={video}
                  playsInline
                  preload="metadata"
                  poster={poster}
                  disablePictureInPicture
                  onPlaying={(e) => {
                    const v = e.currentTarget;
                    if (typeof v.requestVideoFrameCallback === "function")
                      v.requestVideoFrameCallback(() => showVideo(true));
                    else showVideo(true);
                  }}
                  onEnded={() => void finish()}
                  onError={() => {
                    if (startedRef.current) void finish();
                  }}
                />
              )}
              <Image
                src={poster}
                alt=""
                unoptimized
                preload
                width={941}
                height={1672}
                style={{ opacity: visible ? 0 : 1 }}
                onError={() => void finish()}
              />
            </div>
            {!started && (
              <button className="touch" onClick={begin}>
                <span>
                  {demo ? "Toque para abrir o modelo" : "Toque para abrir"}
                </span>
              </button>
            )}
            {video && (
              <button className="skip" onClick={skip}>
                Pular introdução
              </button>
            )}
          </motion.dialog>
        )}
      </AnimatePresence>
    </>
  );
}
