"use client";
import { useRef, useEffect, useState } from "react";
import { media } from "./details";
import { Mail, SkipForward } from "lucide-react";

import s from "./style.module.css";

function Laurel() {
  return (
    <g fill="currentColor">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        d="M108 146C21 139 4 49 83 12"
      />
      {[
        [82, 140, -74],
        [65, 132, -61],
        [50, 120, -48],
        [39, 105, -35],
        [32, 89, -16],
        [30, 73, 0],
        [32, 58, 14],
        [39, 44, 30],
        [50, 32, 41],
        [64, 22, 53],
      ].map(([x, y, a]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 0Q-13 -6 -10 -23Q0 -14 0 0M0 0Q2 -13 11 -18Q11 -7 0 0" />
          <circle r="1.6" cx="-12" cy="-11" />
        </g>
      ))}
      <path d="M77 16Q84 4 98 5Q91 14 77 16" />
    </g>
  );
}
export function Crest() {
  return (
    <svg className={s.crest} viewBox="0 0 200 162" aria-hidden="true">
      <Laurel />
      <g transform="translate(200) scale(-1 1)">
        <Laurel />
      </g>
      <path
        fill="currentColor"
        d="M100 0Q102 9 108 10Q102 11 100 20Q98 11 92 10Q98 9 100 0M100 139l6 6-6 7-6-7z"
      />
      <g
        fontFamily="var(--serif)"
        fontWeight="500"
        fontSize="91"
        fill="currentColor"
      >
        <text x="59" y="97">
          I
        </text>
        <text x="108" y="111">
          J
        </text>
        <text x="78" y="88" fontStyle="italic" fontSize="41">
          &amp;
        </text>
      </g>
    </svg>
  );
}
export function Ornament() {
  return (
    <svg
      className={s.line}
      viewBox="0 0 300 32"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(300) scale(-1 1)" : ""}>
          <path d="M0 16h89c18 0 32-19 45-9 10 8-6 17-9 8-2-6 6-6 6-2M71 16c40 0 47 22 72 5M93 16q22-1 27-12" />
          <path
            fill="currentColor"
            d="M85 16l5 -3 6 3-6 3zM102 14q7-8 15-8-4 7-15 8M105 19q12 1 15 8-10 0-15-8"
          />
        </g>
      ))}
      <path
        fill="currentColor"
        d="M150 25C128 12 145 4 150 13C155 4 172 12 150 25Z"
      />
    </svg>
  );
}
export default function Opening({
  done,
  startMusic,
}: {
  done: () => void;
  startMusic: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [opening, set] = useState(false);
  const [fallback, fail] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!opening) return;
    const film = video.current;
    const timeout = window.setTimeout(done, fallback ? 2450 : 30000);
    return () => {
      window.clearTimeout(timeout);
      film?.pause();
    };
  }, [opening, fallback, done]);
  function begin() {
    startMusic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done();
      return;
    }
    set(true);
    void video.current?.play().catch(() => fail(true));
  }
  return (
    <section
      className={
        s.stage +
        " " +
        (opening ? s.play : "") +
        " " +
        (opening && !fallback ? s.showFilm : "")
      }
      aria-label="Convite de casamento"
    >
      <div className={s.scene}>
        <div className={s.beyond} />
        <div className={s.left} />
        <div className={s.right} />
      </div>
      {!fallback && (
        <video
          className={playing ? s.film + " " + s.running : s.film}
          ref={video}
          src={media + "abertura.mp4"}
          muted
          playsInline
          preload="metadata"
          aria-label="Abertura do convite de casamento"
          onPlaying={() => setPlaying(true)}
          onError={() => fail(true)}
          onEnded={done}
        />
      )}
      {opening && (
        <button className={s.skip} type="button" onClick={done}>
          Pular abertura <SkipForward size={15} />
        </button>
      )}
      <div className={s.dust} aria-hidden>
        {Array.from({ length: 54 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              top: ((i * i * 7) % 101) + "%",
              animationDelay: -i * 0.61 + "s",
              width: 1 + (i % 4),
              height: 1 + (i % 4),
            }}
          />
        ))}
      </div>
      <div className={s.frame}>
        {[1, 2, 3, 4].map((i) => (
          <svg viewBox="0 0 100 100" key={i} fill="none" stroke="currentColor">
            <path d="M0 96V29Q28 29 29 0H96M7 64V35Q32 33 35 7H64M10 10Q5 34 27 8Q6 5 10 10ZM6 43Q19 55 6 67M43 6Q55 19 67 6" />
            <path
              fill="currentColor"
              d="M2 2Q20 4 22 16Q12 15 2 2M2 2Q4 20 16 22Q15 12 2 2M7 71l3 6-3 6-3-6zM71 7l6 3 6-3-6-3z"
            />
          </svg>
        ))}
      </div>
      <div className={s.type}>
        <Crest />
        <h1>
          Iara <span>&amp;</span> John
        </h1>
        <Ornament />
        <p>
          01 <b>·</b> 05 <b>·</b> 2027
        </p>
        <button onClick={begin} disabled={opening}>
          <Mail size={22} strokeWidth={1.4} />
          Abrir convite
        </button>
      </div>
    </section>
  );
}
