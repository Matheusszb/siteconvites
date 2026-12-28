"use client";
import { playMedia } from "@/app/invitation/playback";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapPin,
  Church,
  Martini,
  UserRoundCheck,
  Gift,
  Camera,
  Shirt,
  ArrowUpRight,
  Volume2,
  VolumeX,
} from "lucide-react";
import Countdown from "@/app/Countdown";
import Opening, { Ornament, type Phase } from "./Opening";
import { date, media, type Settings } from "./details";
import { Response, Presents, Album, useRegistry } from "./Forms";
import s from "./style.module.css";

const dress = [
  ["convidados", "Convidados", "Traje esporte fino, sem exigência de cores."],
  ["madrinhas", "Madrinhas e damas de honra", "Vestido dourado."],
  ["padrinhos", "Padrinhos", "Terno preto, camisa branca e gravata dourada."],
  [
    "pajens",
    "Pajens",
    "Calça bege ou palha, camisa branca, suspensório e gravata borboleta dourada ou palha.",
  ],
];
const links = [
  ["local", "Localização", MapPin],
  ["traje", "Dress code", Shirt],
  ["presentes", "Presentes", Gift],
  ["presenca", "Presença", UserRoundCheck],
  ["fotos", "Fotos", Camera],
] as const;
const churchName = "Igreja Matriz Nossa Senhora do Carmo";
const churchAddress =
  "Praça do Carmo, Centro, Carmópolis de Minas – MG, CEP 35534-000.";
const ceremonyQuery = encodeURIComponent(churchName + ", " + churchAddress);
const receptionPoint = "-20.52895736694336,-44.6296501159668";

const places = [
  [
    Church,
    "Cerimônia religiosa",
    churchName,
    churchAddress,
    "20h30",
    "https://www.google.com/maps/search/?api=1&query=" + ceremonyQuery,
    ceremonyQuery,
  ],
  [
    Martini,
    "Recepção",
    "Pesque e Pague Quiosque",
    "Rua Maria do Carmo Alvim Rodrigues, 432, bairro Santo Antônio, Carmópolis de Minas – MG, CEP 35534-000.",
    "Recepção após a cerimônia.",
    `https://www.google.com/maps?q=${receptionPoint}&z=17&hl=pt-BR`,
    receptionPoint,
  ],
] as const;
export default function Invitation({ settings }: { settings: Settings }) {
  const registry = useRegistry(settings.preview);
  const audio = useRef<HTMLAudioElement>(null);
  const [phase, setPhase] = useState<Phase>("sealed");
  const [playing, setPlaying] = useState(false);
  function toggleMusic() {
    const track = audio.current;
    if (!track) return;
    if (!track.paused) track.pause();
    else void playMedia(track).catch(() => setPlaying(false));
  }
  const open = phase === "open";
  const done = useCallback(() => setPhase("open"), []);
  function start() {
    setPhase("playing");
    toggleMusic();
    // Antecipar a foto do casal durante o filme evita uma nova espera na transição.
    const photo = new Image();
    photo.src = media + "casal-sem-letreiro.webp";
  }
  useEffect(() => {
    if (open) {
      window.scrollTo(0, 0);
      document
        .getElementById(location.hash.slice(1) || "inicio")
        ?.focus({ preventScroll: true });
      if (location.hash)
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, [open]);
  return (
    <main className={s.root}>
      <audio
        ref={audio}
        src={media + "musica.mp3"}
        preload="none"
        loop
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <Opening phase={phase} start={start} done={done} />
      {open && (
        <>
          <button
            className={s.music}
            type="button"
            onClick={toggleMusic}
            aria-label={playing ? "Pausar música" : "Tocar música"}
            title={playing ? "Pausar música" : "Tocar música"}
          >
            {playing ? <Volume2 size={21} /> : <VolumeX size={21} />}
          </button>
          <header className={s.hero} id="inicio" tabIndex={-1}>
            <div className={s.portrait}>
              <img
                src={media + "casal-sem-letreiro.webp"}
                alt="Iara e John de mãos dadas em Campos do Jordão"
                fetchPriority="high"
              />
            </div>
            <div className={s.intro}>
              <h1>
                Iara <span>&amp;</span> John
              </h1>
              <Ornament />
              <p>
                Com a bênção de Deus e a alegria de nossos corações, convidamos
                você para celebrar conosco o início de um novo capítulo da nossa
                história.
              </p>
              <h2>01 de maio de 2027</h2>
              <p>Sábado, às 20h30.</p>
              <Countdown at={date} ended="Chegou o grande dia!" />
            </div>
          </header>
          <nav aria-label="Atalhos">
            {links.map(([id, title, Icon]) => (
              <a key={id} href={"#" + id}>
                <Icon />
                {title}
              </a>
            ))}
          </nav>
          <section id="local" className={s.block}>
            <Ornament />
            <h2>Como chegar</h2>
            <div className={s.locations}>
              {places.map(([Icon, title, name, address, time, url, query]) => (
                <article key={title}>
                  <Icon />
                  <h3>{title}</h3>
                  <strong>{name}</strong>
                  <p>{address}</p>
                  <em>{time}</em>
                  <iframe
                    className={s.map}
                    title={"Google Maps: " + name}
                    src={`https://maps.google.com/maps?q=${query}&z=17&hl=pt-BR&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    allowFullScreen
                  />
                  <a
                    className={s.action}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Como chegar <ArrowUpRight size={17} />
                  </a>
                </article>
              ))}
            </div>
          </section>
          <section id="traje" className={s.block}>
            <Ornament />
            <h2>Dress code</h2>
            <div className={s.grid}>
              {dress.map(([file, title, description]) => (
                <article key={file}>
                  <img
                    loading="lazy"
                    src={media + file + ".webp"}
                    alt={"Referência de traje para " + title.toLowerCase()}
                  />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>
          <section id="presentes" className={s.block}>
            <Ornament />
            <h2>Lista de presentes</h2>
            <Presents registry={registry} />
          </section>
          <section id="presenca" className={s.split}>
            <img
              loading="lazy"
              src={media + "foto4.webp"}
              alt="Iara e John ao pôr do sol"
            />
            <div>
              <Ornament />
              <h2>Confirmação de presença</h2>
              <Response settings={settings} registry={registry} />
            </div>
          </section>
          <section className={s.memories}>
            <Ornament />
            <h2>Galeria de fotos</h2>
            <div className={s.strip}>
              {[1, 2, 3, 5, 6].map((i) => (
                <img
                  key={i}
                  loading="lazy"
                  src={media + "foto" + i + ".webp"}
                  alt="Iara e John em viagem"
                />
              ))}
            </div>
          </section>
          <section id="fotos" className={s.block}>
            <Camera />
            <h2>Compartilhe suas memórias</h2>
            <Album preview={settings.preview} />
          </section>
          <footer>
            Iara &amp; John
            <Ornament />
          </footer>
        </>
      )}
    </main>
  );
}
