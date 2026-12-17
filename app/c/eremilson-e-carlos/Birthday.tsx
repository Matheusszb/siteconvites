"use client";
import "@fontsource-variable/montserrat";
import { useState, useEffect, useRef, useReducer } from "react";
import {
  ArrowRight,
  Volume2,
  VolumeX,
  Check,
  ChevronRight,
} from "lucide-react";
import {
  art,
  media,
  scenes,
  clips,
  files,
  photo,
  portraits,
  contactSeconds,
  when,
  type Party,
} from "./details";
import Details from "./Content";
import s from "./birthday.module.css";

const sequence = [
  "welcome",
  "fly",
  "arrive",
  "pool",
  "ready",
  "clink",
  "story",
  "ready",
  "clink",
  "story",
  "ready",
  "clink",
  "story",
  "reveal",
  "ticket",
] as const;
type Action = { from: number; to?: "skip" | "replay" };
function transition(index: number, action: Action) {
  if (action.from !== index) return index;
  if (action.to === "replay") return 0;
  if (action.to === "skip") return sequence.length - 1;
  return Math.min(index + 1, sequence.length - 1);
}
const captions = [
  "Existem momentos que merecem ser celebrados…",
  "Histórias que merecem ser lembradas…",
  "E novidades que merecem um brinde especial.",
];
const toasts = [
  [
    "Um brinde à vida!",
    "Eremilson Moura",
    "33 anos",
    "Às conquistas, aos sonhos realizados e aos novos caminhos que ainda estão por vir.",
    "Vamos ao próximo brinde",
  ],
  [
    "Um brinde às boas histórias!",
    "Carlos A Botella",
    "62 anos",
    "Às experiências vividas, às boas lembranças e aos muitos momentos que ainda vamos celebrar.",
    "Preparado para o último brinde?",
  ],
  [
    "O terceiro brinde…",
    "",
    "",
    "Temos uma novidade muito especial que queremos compartilhar com você.",
    "Revelar meu convite",
  ],
];
import { Leaves, Mark, Ornament } from "./Art";
function Soundtrack() {
  const track = new Audio(
    media(files.includes("musica.mp3") ? "musica.mp3" : "mar.mp3"),
  );
  if (typeof AudioContext === "undefined") {
    const glass = new Audio(media("cristal.mp3"));
    track.loop = true;
    track.volume = 0.64;
    const pause = () => {
      track.pause();
      glass.pause();
    };
    return {
      start: () => {
        glass.muted = true;
        void glass
          .play()
          .then(() => {
            glass.pause();
            glass.currentTime = 0;
            glass.muted = false;
          })
          .catch(() => {
            glass.muted = false;
          });
        return track.play();
      },
      pause,
      close: pause,
      lower: (v: boolean) => {
        track.volume = v ? 0.25 : 0.64;
      },
      ring: () => {
        if (!track.paused) {
          glass.currentTime = 0;
          void glass.play().catch(() => {});
        }
      },
    };
  }
  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  track.loop = true;
  ctx.createMediaElementSource(track).connect(gain);
  let crystal: AudioBuffer | undefined;
  void fetch(media("cristal.mp3"))
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((b) => {
      crystal = b;
    })
    .catch(() => {});
  return {
    start: async () => {
      await Promise.all([ctx.resume(), track.play()]);
    },
    pause: () => {
      track.pause();
      void ctx.suspend();
    },
    lower: (v: boolean) =>
      gain.gain.setTargetAtTime(v ? 0.25 : 0.64, ctx.currentTime, 0.4),
    ring: () => {
      if (crystal && ctx.state === "running") {
        const node = ctx.createBufferSource();
        node.buffer = crystal;
        node.connect(ctx.destination);
        node.start();
      }
    },
    close: () => {
      track.pause();
      void ctx.close();
    },
  };
}

export default function Birthday({
  e,
  preview = false,
  demo,
}: {
  e: Party;
  preview?: boolean;
  demo?: React.ReactNode;
}) {
  const [index, dispatch] = useReducer(transition, 0),
    stage = sequence[index];
  const round = Math.max(0, Math.min(2, Math.floor((index - 4) / 3)));
  const [title, name, age, words, cta] = toasts[round];
  const [playing, setPlaying] = useState(false),
    sound = useRef<ReturnType<typeof Soundtrack> | null>(null);
  const [ending, setEnding] = useState(false);
  const [failed, setFailed] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reduced, reduce] = useState(false);
  const screen = useRef<HTMLDivElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const film =
    stage === "clink"
      ? 3
      : stage === "reveal"
        ? 4
        : index >= 1 && index <= 3
          ? index - 1
          : -1;
  const file = clips[film] + ".mp4";
  const useFilm =
    !demo && film >= 0 && !reduced && failed !== index && files.includes(file);
  const frames = demo
    ? scenes.map((_, i) => art(i === 0 ? "praia" : "piscina"))
    : scenes;
  const next = () => dispatch({ from: index });
  const poster =
    stage === "welcome"
      ? frames[0]
      : stage === "ready" || (stage === "clink" && useFilm)
        ? frames[3]
        : stage === "clink"
          ? art("piscina")
          : stage === "reveal"
            ? frames[4]
            : frames[film];
  function toggle() {
    if (playing) {
      sound.current?.pause();
      setPlaying(false);
      return;
    }
    try {
      sound.current ??= Soundtrack();
      void sound.current
        .start()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } catch {
      setPlaying(false);
    }
  }
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    if (screen.current?.querySelector("img")?.complete) setLoaded(true);
    const timer = setTimeout(() => setLoaded(true), 1800);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", sync);
      sound.current?.close();
      sound.current = null;
    };
  }, []);
  useEffect(() => {
    sound.current?.lower(round === 2 && stage !== "ticket");
  }, [round, stage, playing]);
  useEffect(() => {
    setEnding(false);
    const move = () => dispatch({ from: index });
    if (index !== 0 || document.activeElement === document.body)
      screen.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    if (useFilm) {
      const v = video.current!;
      let last = -1,
        stuck = 0,
        rang = false;
      const fallback = () => setFailed(index);
      void v.play().catch(() => {
        if (v.isConnected) fallback();
      });
      const guard = setInterval(() => {
        if (document.hidden) return;
        if (v.currentTime === last) {
          if (++stuck >= 7) fallback();
        } else stuck = 0;
        last = v.currentTime;
      }, 1000);
      let frame = 0;
      function contact() {
        if (contactSeconds !== null && v.currentTime >= contactSeconds) {
          if (!rang) sound.current?.ring();
          rang = true;
          return;
        }
        frame = requestAnimationFrame(contact);
      }
      if (film === 3 && contactSeconds !== null) contact();
      return () => {
        clearInterval(guard);
        cancelAnimationFrame(frame);
      };
    }
    if (film < 0) return;
    const clink = stage === "clink";
    const ring = clink
      ? setTimeout(() => sound.current?.ring(), reduced ? 0 : 600)
      : undefined;
    const timer = setTimeout(
      move,
      clink ? (reduced ? 550 : 1600) : stage === "reveal" ? 1250 : 3400,
    );
    return () => {
      clearTimeout(timer);
      clearTimeout(ring);
    };
  }, [index, useFilm, film, stage, reduced]);
  const main = stage === "ticket",
    lobby = stage === "welcome",
    story = stage === "story",
    ready = stage === "ready";
  const videoClink = film === 3 && contactSeconds === null && playing;
  useEffect(() => {
    if (ready && !demo) new Image().src = portraits[round];
  }, [ready, round, demo]);
  return (
    <main className={s.root} data-sample={demo ? "" : undefined}>
      <button
        className={s.audio}
        onClick={toggle}
        aria-label={playing ? "Desativar áudio" : "Ativar áudio"}
        aria-pressed={playing}
      >
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
      <div ref={screen} tabIndex={-1} className={s.screen}>
        {main ? (
          <Details
            e={e}
            demo={demo}
            preview={preview}
            replay={() => {
              sound.current?.pause();
              setPlaying(false);
              setFailed(null);
              dispatch({ from: index, to: "replay" });
            }}
          />
        ) : (
          <div
            className={s.stage}
            data-state={stage}
            data-tribute={story ? round + 1 : undefined}
            key={index}
          >
            {poster && (
              <img
                className={s.scene}
                alt=""
                fetchPriority="high"
                src={stage === "reveal" && ending ? scenes[5] : poster}
                onLoad={() => setLoaded(true)}
              />
            )}
            {useFilm && (
              <video
                ref={video}
                className={s.movie}
                src={media(file)}
                poster={poster}
                playsInline
                muted={!videoClink}
                preload="auto"
                onEnded={next}
                onError={() => setFailed(index)}
                onTimeUpdate={(ev) => {
                  const v = ev.currentTarget;
                  if (film === 4 && v.duration - v.currentTime < 1.1)
                    setEnding(true);
                  if (v.duration - v.currentTime < 0.38) v.style.opacity = "0";
                }}
              />
            )}
            {!demo &&
              film >= 0 &&
              film < 2 &&
              files.includes(clips[film + 1] + ".mp4") &&
              !reduced && (
                <video
                  src={media(clips[film + 1] + ".mp4")}
                  hidden
                  muted
                  playsInline
                  preload="metadata"
                />
              )}
            <div className={s.shade} />
            {(lobby || (story && round < 2)) && <Leaves />}
            {lobby && (
              <div className={s.welcome}>
                <Mark />
                <div className={s.verses}>
                  <p>Dois aniversários.</p>
                  <p>Três motivos para brindar.</p>
                  <p>Uma surpresa para compartilhar.</p>
                </div>
                <Ornament />
                <h1>
                  Eremilson <em>&amp;</em> Carlos
                </h1>
                <time className={s.date} dateTime={e.starts_at}>
                  {when(e.starts_at).date}
                </time>
                <button
                  className={s.gold}
                  onClick={() => {
                    if (!playing) toggle();
                    next();
                  }}
                >
                  Viver essa experiência <ArrowRight />
                </button>
              </div>
            )}
            {film >= 0 && film < 3 && (
              <p role="status" className={s.caption}>
                {captions[film]}
              </p>
            )}
            {(ready || stage === "clink") && !useFilm && (
              <div className={s.toast}>
                <div
                  className={s.steps}
                  aria-label={"Brinde " + (round + 1) + " de 3"}
                >
                  {["I", "II", "III"].map((x, i) => (
                    <span
                      key={x}
                      aria-current={i === round ? "step" : undefined}
                    >
                      {i < round ? <Check /> : x}
                    </span>
                  ))}
                </div>
                {round === 2 && (
                  <p>Alguns momentos guardam surpresas especiais…</p>
                )}
                <button
                  disabled={!ready}
                  onClick={next}
                  aria-label="Toque nas taças para brindar"
                  className={s.glasses}
                  data-still={!demo && !!photo("cena-04")}
                >
                  <span>Toque nas taças para brindar</span>
                  <span className={s.pair}>
                    {(demo || !photo("cena-04") || !ready) &&
                      [0, 1].map((i) => (
                        <img key={i} src={art("tacas-confirmacao")} alt="" />
                      ))}
                  </span>
                </button>
              </div>
            )}
            {story && (
              <>
                {round === 2 ? (
                  <img
                    className={s.together}
                    src={demo ? art("praia") : portraits[round]}
                    alt={
                      demo ? "" : "Eremilson e Carlos sorrindo um para o outro"
                    }
                  />
                ) : (
                  <div className={s.arch}>
                    <img
                      src={demo ? frames[round] : portraits[round]}
                      alt={demo ? "" : name}
                    />
                  </div>
                )}
                <div className={s.story}>
                  <h2>{title}</h2>
                  {name && (
                    <>
                      <h3>{name}</h3>
                      {demo ? (
                        <Ornament />
                      ) : (
                        <span className={s.date}>{age}</span>
                      )}
                    </>
                  )}
                  <p>{words}</p>
                  {round === 2 && (
                    <p>Mas essa surpresa ficará para o grande dia!</p>
                  )}
                  <button className={s.gold} onClick={next}>
                    {cta}
                    <ArrowRight />
                  </button>
                </div>
              </>
            )}
            {stage === "reveal" && (!useFilm || ending) && (
              <div className={s.flash} />
            )}
            {stage !== "clink" && stage !== "reveal" && (
              <button
                className={s.skip}
                onClick={() => dispatch({ from: index, to: "skip" })}
              >
                Pular abertura
                <ChevronRight size={15} />
              </button>
            )}
            {!loaded && lobby && (
              <div className={s.loader}>
                <Mark />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
