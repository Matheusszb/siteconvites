"use client";
import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Church,
  Martini,
  UserRoundCheck,
  Gift,
  Camera,
  Shirt,
  ArrowUpRight,
} from "lucide-react";
import Countdown from "@/app/Countdown";
import Opening, { Crest, Ornament } from "./Opening";
import { date, media, type Settings } from "./details";
import { Response, Presents, Album } from "./Forms";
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
  ["presenca", "Presença", UserRoundCheck],
  ["presentes", "Presentes", Gift],
  ["fotos", "Fotos", Camera],
] as const;
const places = [
  [
    Church,
    "Cerimônia religiosa",
    "Igreja Matriz Nossa Senhora do Carmo",
    "Praça do Carmo, Centro, Carmópolis de Minas – MG, CEP 35534-000.",
    "20h30",
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "Igreja Matriz Nossa Senhora do Carmo, Praça do Carmo, Centro, Carmópolis de Minas – MG, CEP 35534-000.",
      ),
  ],
  [
    Martini,
    "Recepção",
    "Pesque e Pague Quiosque",
    "Rua Maria do Carmo Alvim Rodrigues, 432, bairro Santo Antônio, Carmópolis de Minas – MG, CEP 35534-000.",
    "Recepção após a cerimônia.",
    "https://www.google.com/maps?q=-20.52895736694336,-44.6296501159668&z=17&hl=pt-BR",
  ],
] as const;
export default function Invitation({ settings }: { settings: Settings }) {
  const [open, set] = useState(false);
  const done = useCallback(() => {
    set(true);
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (links.some(([id]) => location.hash === "#" + id)) set(true);
  }, []);
  useEffect(() => {
    if (open) {
      document
        .getElementById(location.hash.slice(1) || "inicio")
        ?.focus({ preventScroll: true });
      if (location.hash)
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, [open]);
  return (
    <main className={s.root}>
      {!open ? (
        <Opening done={done} />
      ) : (
        <>
          <header className={s.hero} id="inicio" tabIndex={-1}>
            <img
              src={media + "casal-sem-letreiro.webp"}
              alt="Iara e John de mãos dadas em Campos do Jordão"
              fetchPriority="high"
            />
            <div>
              <Crest />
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
              {places.map(([Icon, title, name, address, time, url]) => (
                <article key={title}>
                  <Icon />
                  <h3>{title}</h3>
                  <strong>{name}</strong>
                  <p>{address}</p>
                  <em>{time}</em>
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
          <section id="presenca" className={s.split}>
            <img
              loading="lazy"
              src={media + "foto4.webp"}
              alt="Iara e John ao pôr do sol"
            />
            <div>
              <Ornament />
              <h2>Confirmação de presença</h2>
              <Response settings={settings} />
            </div>
          </section>
          <section id="presentes" className={s.block}>
            <Ornament />
            <h2>Lista de presentes</h2>
            <Presents preview={settings.preview} />
          </section>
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
