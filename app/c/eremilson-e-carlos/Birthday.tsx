"use client";
import "@fontsource-variable/montserrat";
import { useState, useEffect, useRef, useReducer } from "react";
import { ArrowRight, Volume2, VolumeX, ChevronRight } from "lucide-react";
import {
  art,
  media,
  posters,
  clips,
  files,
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
function Soundtrack(demo: boolean) {
  const track = new Audio(
    media(files.includes("musica.mp3") ? "musica.mp3" : "mar.mp3"),
  );
  track.loop = true;
  const crystal = media(demo ? "cristal.mp3" : "brinde.mp3");
  const light = media("brilho.mp3");
  if (typeof AudioContext === "undefined") {
    const effects = [new Audio(crystal), new Audio(light)];
    track.volume = 0.64;
    const pause = () => {
      track.pause();
      effects.forEach((effect) => effect.pause());
    };
    return {
      start: () => {
        for (const effect of effects) {
          effect.muted = true;
          void effect
            .play()
            .then(() => {
              effect.pause();
              effect.currentTime = 0;
            })
            .catch(() => {})
            .finally(() => {
              effect.muted = false;
            });
        }
        return track.play();
      },
      pause,
      close: pause,
      lower: (v: boolean) => {
        track.volume = v ? 0.25 : 0.64;
      },
      cue: (kind: "ring" | "light") => {
        if (!track.paused) {
          const effect = effects[kind === "ring" ? 0 : 1];
          effect.currentTime = 0;
          void effect.play().catch(() => {});
        }
      },
    };
  }
  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  ctx.createMediaElementSource(track).connect(gain);
  const buffers = new Map<string, AudioBuffer>();
  for (const url of [crystal, light]) {
    void fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((b) => buffers.set(url, b))
      .catch(() => {});
  }
  let effect: AudioBufferSourceNode | undefined;
  return {
    start: async () => {
      await Promise.all([ctx.resume(), track.play()]);
    },
    pause: () => {
      track.pause();
      effect?.stop();
      void ctx.suspend();
    },
    lower: (v: boolean) =>
      gain.gain.setTargetAtTime(v ? 0.25 : 0.64, ctx.currentTime, 0.4),
    cue: (kind: "ring" | "light") => {
      const buffer = buffers.get(kind === "ring" ? crystal : light);
      if (buffer && !track.paused && ctx.state === "running") {
        effect = ctx.createBufferSource();
        effect.buffer = buffer;
        effect.connect(ctx.destination);
        effect.start();
      }
    },
    close: () => {
      track.pause();
      void ctx.close();
    },
  };
}

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span
      key={i}
      className={s.word}
      style={{ animationDelay: i * 0.075 + 0.14 + "s" }}
    >
      {i > 0 ? " " : ""}
      {word}
    </span>
  ));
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
  const [leaving, setLeaving] = useState(false);
  const [ending, setEnding] = useState(false);
  const [failed, setFailed] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reduced, reduce] = useState(true);
  const mutedByGuest = useRef(false);
  const [contact, setContact] = useState(-1);
  const struck = useRef(-1);
  const screen = useRef<HTMLDivElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const main = stage === "ticket",
    lobby = stage === "welcome",
    story = stage === "story",
    ready = stage === "ready",
    clink = stage === "clink",
    reveal = stage === "reveal";
  const film = clink
    ? 3
    : reveal
      ? 4
      : index >= 1 && index <= 3
        ? index - 1
        : -1;
  const scene = ready ? 3 : film;
  const cinema = !demo && scene >= 0;
  const animated = !demo && !reduced;
  const useFilm =
    animated &&
    film >= 0 &&
    failed !== index &&
    files.includes(clips[film] + ".mp4");
  const upcoming = lobby ? 0 : story ? (round === 2 ? 4 : 3) : film + 1;
  const next = () => dispatch({ from: index });
  const date = new Date(e.starts_at)
    .toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" })
    .replaceAll("/", ".");
  const completed = round + Number(story || (clink && contact === index));
  const [cut, setCut] = useState(-1);
  function toggle() {
    mutedByGuest.current = playing;
    if (playing) {
      sound.current?.pause();
      setPlaying(false);
      return;
    }
    try {
      sound.current ??= Soundtrack(!!demo);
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
    if (index !== 0 || document.activeElement === document.body)
      screen.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);
  useEffect(() => {
    if (!leaving || !lobby) return;
    const timer = setTimeout(
      () => {
        setLeaving(false);
        dispatch({ from: index });
      },
      reduced ? 0 : 440,
    );
    return () => clearTimeout(timer);
  }, [leaving, lobby, index, reduced]);
  useEffect(() => {
    if (!reveal || !ending) return;
    sound.current?.cue("light");
    const timer = setTimeout(
      () => dispatch({ from: index }),
      reduced ? 250 : 1430,
    );
    return () => clearTimeout(timer);
  }, [reveal, ending, reduced, index]);
  useEffect(() => {
    if (film < 0 || ending) return;
    const move = () => dispatch({ from: index });
    const strike = () => {
      if (struck.current === index) return;
      struck.current = index;
      setContact(index);
      sound.current?.cue("ring");
    };
    if (useFilm) {
      const v = video.current!;
      let last = -1,
        stalled = 0,
        frame = 0,
        active = true;
      const fallback = () => {
        if (active) setFailed(index);
      };
      if (v.error) fallback();
      else void v.play().catch(fallback);
      const guard = setInterval(() => {
        if (document.hidden || v.ended) return;
        if (v.paused && v.readyState >= 2) void v.play().catch(fallback);
        if (v.currentTime === last) {
          if (++stalled >= 5) fallback();
        } else stalled = 0;
        last = v.currentTime;
      }, 1000);
      function sync() {
        if (clink && v.currentTime >= contactSeconds) strike();
        else if (reveal && v.duration - v.currentTime <= 0.94) setEnding(true);
        else frame = requestAnimationFrame(sync);
      }
      if (clink || reveal) sync();
      return () => {
        active = false;
        clearInterval(guard);
        cancelAnimationFrame(frame);
      };
    }
    if (reveal) {
      setEnding(true);
      return;
    }
    const ring = clink ? setTimeout(strike, reduced ? 0 : 600) : undefined;
    const timer = setTimeout(move, clink ? (reduced ? 550 : 1600) : 3800);
    return () => {
      clearTimeout(timer);
      clearTimeout(ring);
    };
  }, [index, useFilm, film, clink, reveal, reduced, ending]);
  useEffect(() => {
    if (ready && !demo) new Image().src = portraits[round];
  }, [ready, round, demo]);
  return (
    <main className={s.root} data-sample={demo ? "" : undefined}>
      <button
        className={s.audio}
        disabled={reveal && ending}
        onClick={toggle}
        aria-label={playing ? "Desativar áudio" : "Ativar áudio"}
        aria-pressed={playing}
      >
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
      <div ref={screen} tabIndex={-1} className={s.screen}>
        {main && ending && !reduced && (
          <div className={s.afterglow} aria-hidden />
        )}
        {main ? (
          <Details
            e={e}
            demo={demo}
            preview={preview}
            replay={() => {
              sound.current?.pause();
              setPlaying(false);
              setFailed(null);
              setEnding(false);
              setLeaving(false);
              setCut(-1);
              setContact(-1);
              struck.current = -1;
              dispatch({ from: index, to: "replay" });
            }}
          />
        ) : (
          <div
            className={s.stage}
            data-state={stage}
            data-tribute={story ? round + 1 : undefined}
            data-cinema={cinema ? "" : undefined}
            data-leaving={leaving || undefined}
            data-ending={ending || undefined}
          >
            {(lobby || (demo && !story)) && (
              <img
                className={s.scene}
                alt=""
                fetchPriority="high"
                src={art(lobby || film === 0 ? "praia" : "piscina")}
                onLoad={() => setLoaded(true)}
              />
            )}
            {!demo && (
              <div className={s.frame} aria-hidden>
                {clips.map((clip, i) => {
                  const current = scene === i;
                  // Keep the last frame under the next shot until its first frame has painted.
                  const previous =
                    i === scene - 1 && (scene < 3 || (ready && round === 0));
                  const preload =
                    i === upcoming && animated && !clink && !ready;
                  if (!current && !previous && !preload) return null;
                  const play = current && useFilm;
                  return (
                    <div
                      key={i === 3 ? clip + (story ? round + 1 : round) : clip}
                      className={s.shot}
                      data-active={current || undefined}
                      data-past={previous || undefined}
                    >
                      <img alt="" src={posters[i]} />
                      {animated &&
                        (play || preload || previous || ready) &&
                        files.includes(clip + ".mp4") && (
                          <video
                            ref={play ? video : undefined}
                            src={media(clip + ".mp4")}
                            poster={posters[i]}
                            playsInline
                            muted
                            preload={lobby ? "metadata" : "auto"}
                            onPlaying={(ev) => {
                              ev.currentTarget.style.opacity = "1";
                            }}
                            onEnded={
                              play
                                ? () => (reveal ? setEnding(true) : next())
                                : undefined
                            }
                            onError={play ? () => setFailed(index) : undefined}
                            onTimeUpdate={
                              play && film < 3
                                ? (ev) => {
                                    const v = ev.currentTarget;
                                    if (v.duration - v.currentTime < 0.65)
                                      setCut(index);
                                  }
                                : undefined
                            }
                          />
                        )}
                    </div>
                  );
                })}
                {cinema && (
                  <>
                    <div className={s.insignia}>
                      <Mark />
                    </div>
                    <time className={s.seal} dateTime={e.starts_at}>
                      {date}
                    </time>
                    {contact === index && <div className={s.glint} />}
                  </>
                )}
              </div>
            )}
            <div className={s.shade} />
            {(lobby || cinema || (story && round < 2)) && <Leaves />}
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
                <time
                  className={s.date}
                  dateTime={e.starts_at}
                  aria-label={when(e.starts_at).date}
                >
                  {demo ? when(e.starts_at).date : date}
                </time>
                <button
                  className={s.gold}
                  onClick={() => {
                    if (!playing && !mutedByGuest.current) toggle();
                    setLeaving(true);
                  }}
                >
                  Viver essa experiência <ArrowRight />
                </button>
              </div>
            )}
            {film >= 0 && film < 3 && (
              <p
                key={film}
                role="status"
                className={s.caption}
                data-cut={cut === index || undefined}
              >
                <Words text={captions[film]} />
              </p>
            )}
            {(ready || clink || story) && (
              <div
                className={s.steps}
                role="progressbar"
                aria-label="Brindes realizados"
                aria-valuenow={completed}
                aria-valuemin={0}
                aria-valuemax={3}
              >
                {[0, 1, 2].map((i) => (
                  <span key={i} data-filled={i < completed || undefined} />
                ))}
              </div>
            )}
            {(ready || (clink && demo)) && (
              <div className={s.toast}>
                {round === 2 && (
                  <p>Alguns momentos guardam surpresas especiais…</p>
                )}
                <button
                  disabled={!ready}
                  onClick={next}
                  aria-label="Toque nas taças para brindar"
                  className={s.glasses}
                >
                  <span>Toque nas taças para brindar</span>
                  <span className={s.pair}>
                    {demo &&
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
                      src={
                        demo
                          ? art(round ? "piscina" : "praia")
                          : portraits[round]
                      }
                      alt={demo ? "" : name}
                    />
                  </div>
                )}
                <div className={s.story}>
                  <h2>
                    <Words text={title} />
                  </h2>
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
                  <p>
                    <Words text={words} />
                  </p>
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
            {reveal && ending && (
              <div className={s.flash} aria-hidden>
                {Array.from({ length: 18 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      rotate: i * 137.5 + "deg",
                      animationDelay: (i % 6) * 0.06 + "s",
                    }}
                  />
                ))}
              </div>
            )}
            {!ending && (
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
