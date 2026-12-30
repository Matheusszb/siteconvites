"use client";

import Image from "next/image";
import {
  CalendarDays,
  CalendarPlus,
  ChevronsDown,
  Clock3,
  MapPin,
  Music2,
  Pause,
  X,
  Copy,
  Gift,
  Menu,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import RSVP from "@/app/invitation/RSVP";
import { playMedia, useOpeningGuard } from "@/app/invitation/playback";
import { folder, slug, wedding, gifts, price, maps, startsAt } from "./details";
import s from "./style.module.css";
import intro from "./opening.module.css";

type Props = {
  music: string | null;
  venuePhoto: string;
  rsvp: { id: string; limit: number; preview: boolean; closed: boolean };
  pix: {
    key: string;
    receiver: string;
    bank?: string;
  } | null;
};
function Art({ name, className }: { name: string; className?: string }) {
  return (
    <Image
      className={className}
      unoptimized
      width={800}
      height={800}
      src={folder + name + ".webp"}
      alt=""
    />
  );
}
function Countdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const end = Date.parse(startsAt);
    const timer = setInterval(tick, 1000);
    function tick() {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) clearInterval(timer);
    }
    tick();
    return () => clearInterval(timer);
  }, []);
  if (remaining === 0) return <p>Chegou o grande momento!</p>;
  const seconds = remaining ?? 0;
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  return (
    <>
      <div className={s.clock} role="timer" aria-label="Tempo restante">
        {["Dias", "Horas", "Minutos", "Segundos"].map((unit, i) => (
          <span key={unit}>
            <strong>
              {remaining === null ? "––" : String(values[i]).padStart(2, "0")}
            </strong>
            {unit}
          </span>
        ))}
      </div>
    </>
  );
}

function Music({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <audio
        ref={audio}
        src={src}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        className={s.music}
        aria-label={playing ? "Pausar música" : "Tocar música"}
        onClick={async () => {
          const player = audio.current!;
          if (!player.paused) return player.pause();
          try {
            setFailed(false);
            await player.play();
          } catch {
            setFailed(true);
          }
        }}
      >
        {playing ? <Pause /> : <Music2 />}
        {failed && <span role="alert">Não foi possível tocar a música.</span>}
      </button>
    </>
  );
}
const initialGiftCount = 12;

function Gifts({ pix }: Pick<Props, "pix">) {
  const modal = useRef<HTMLDialogElement>(null);
  const firstExtra = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [selected, select] = useState(gifts[0]);
  const [message, report] = useState("");
  const shown = expanded ? gifts : gifts.slice(0, initialGiftCount);
  useEffect(() => {
    if (expanded) firstExtra.current?.focus({ preventScroll: true });
  }, [expanded]);
  return (
    <section id="presentes" className={s.giftSection}>
      <Art name="laco" className={s.bow} />
      <h2>Presentes para os noivos</h2>
      <p>Escolha uma contribuição divertida para nossa vida de casados!</p>
      <div id="lista-presentes" className={s.gifts}>
        {shown.map((g, index) => (
          <article key={g.name}>
            <Image
              unoptimized
              loading="lazy"
              width={420}
              height={420}
              src={g.src}
              alt=""
            />
            <h3>{g.name}</h3>
            <p>{g.description}</p>
            <strong>{price.format(g.value)}</strong>
            <button
              ref={index === initialGiftCount ? firstExtra : undefined}
              aria-haspopup="dialog"
              aria-label={"Presentear: " + g.name}
              className={s.action}
              onClick={() => {
                select(g);
                report("");
                modal.current?.showModal();
              }}
            >
              <Gift size={17} />
              Presentear
            </button>
          </article>
        ))}
      </div>
      {shown.length < gifts.length && (
        <button
          type="button"
          className={s.outline + " " + s.moreGifts}
          aria-controls="lista-presentes"
          onClick={() => setExpanded(true)}
        >
          Ver mais presentes
          <ChevronsDown size={18} aria-hidden />
        </button>
      )}
      <dialog
        ref={modal}
        aria-labelledby="gift-title"
        closedby="any"
        className={s.pix}
        onClose={() => report("")}
      >
        <button
          className="close"
          aria-label="Fechar"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <Image unoptimized width={108} height={108} src={selected.src} alt="" />
        <h2 id="gift-title">{selected.name}</h2>
        <strong>{price.format(selected.value)}</strong>
        {pix ? (
          <>
            {pix.receiver && <p>Titular: {pix.receiver}</p>}
            {pix.bank && <p>{pix.bank}</p>}
            <p>Chave Pix</p>
            <code>{pix.key}</code>
            <p>Informe o valor do presente no aplicativo do seu banco.</p>
            <button
              className={s.action}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(pix.key);
                  report("Chave Pix copiada!");
                } catch {
                  report("Selecione a chave acima e copie manualmente.");
                }
              }}
            >
              <Copy size={16} />
              Copiar chave Pix
            </button>
            <p role="status">{message}</p>
          </>
        ) : (
          <p>Os noivos vão disponibilizar a chave Pix em breve.</p>
        )}
      </dialog>
    </section>
  );
}
function Calendar() {
  return (
    <a
      className={s.outline}
      href={"/c/" + slug + "/calendario"}
      download={slug + ".ics"}
    >
      <CalendarPlus size={18} />
      Adicionar ao calendário
    </a>
  );
}
function Opening({ finish }: { finish: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [fading, setFading] = useState(false);
  useOpeningGuard(video, playing, finish);

  async function start() {
    const clip = video.current;
    if (
      !clip ||
      clip.error ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return finish();
    setPlaying(true);
    try {
      await playMedia(clip);
    } catch {
      finish();
    }
  }
  return (
    <div className={intro.opening} data-fading={fading}>
      <video
        ref={video}
        poster={folder + "capa.webp"}
        src={"/convites/" + slug + "/abertura.mp4"}
        preload="metadata"
        playsInline
        aria-hidden
        onTimeUpdate={({ currentTarget }) => {
          if (currentTarget.duration - currentTarget.currentTime < 0.46)
            setFading(true);
        }}
        onEnded={finish}
        onError={() => {
          if (playing) finish();
        }}
      />
      {playing ? (
        <button className={intro.skip} onClick={finish}>
          Pular animação
        </button>
      ) : (
        <button
          className={intro.unseal}
          aria-label="Abrir convite de Felipe e Mirella"
          onClick={start}
        />
      )}
    </div>
  );
}

export default function Invitation({ pix, rsvp, music, venuePhoto }: Props) {
  const [opened, setOpened] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const confirmation = rsvp.closed ? (
    <p>As confirmações de presença foram encerradas.</p>
  ) : (
    <RSVP
      {...rsvp}
      slug={slug}
      autoOpenWhatsApp={false}
      wedding={{ seal: folder + "monograma.webp" }}
    />
  );
  return (
    <>
      {!opened && <Opening finish={() => setOpened(true)} />}
      <main className={s.page} id="inicio" inert={!opened}>
        <header
          className={s.header}
          onKeyDown={(e) => {
            if (e.key === "Escape" && open) {
              setOpen(false);
              menuButton.current?.focus();
            }
          }}
        >
          <a
            href="#inicio"
            aria-label="Felipe e Mirella"
            onClick={() => setOpen(false)}
          >
            <Art name="monograma" />
          </a>
          <button
            ref={menuButton}
            className={s.menu}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            id="menu"
            className={open ? s.open : undefined}
            onClick={() => setOpen(false)}
          >
            <a href="#inicio">Início</a>
            <a href="#local">Local</a>
            <a href="#presentes">Presentes</a>
          </nav>
          <div onClick={() => setOpen(false)}>{confirmation}</div>
        </header>
        <section className={s.hero} onClick={() => setOpen(false)}>
          <Art name="rosas-canto-superior" className={s.upper} />
          <div className={s.layout}>
            <div className={s.copy}>
              <h1>
                Felipe <span>&amp;</span>
                <br />
                Mirella
              </h1>
              <Art name="ornamento-dourado" className={s.divider} />
              <div className={s.date}>
                <CalendarDays aria-hidden />
                <span>
                  {wedding.day} de {wedding.year}
                </span>
                <i />
                <Clock3 aria-hidden />
                {wedding.time}
              </div>
              <blockquote>“{wedding.quote}”</blockquote>
              {confirmation}
            </div>
            <figure className={s.frame}>
              <Image
                unoptimized
                priority
                width={1086}
                height={1448}
                src={folder + "casal-1.webp"}
                alt="Felipe e Mirella se beijam à beira-mar"
              />
            </figure>
          </div>
          <Art name="rosas-canto-inferior" className={s.lower} />
          <a
            className={s.down}
            href="#contagem"
            aria-label="Ir para a contagem regressiva"
          >
            <ChevronsDown size={30} strokeWidth={1.2} />
          </a>
        </section>
        <section className={s.countdown} id="contagem">
          <h2>Contagem regressiva</h2>
          <Countdown />
        </section>
        <section className={s.venue} id="local">
          <Image
            unoptimized
            width={1078}
            height={1600}
            src={venuePhoto}
            alt="Corredor florido do Garden Fest Arujá"
          />
          <div>
            <MapPin size={32} strokeWidth={1.2} />
            <h2>{wedding.venue}</h2>
            <p>{wedding.address}</p>
            <a
              className={s.action}
              target="_blank"
              rel="noreferrer"
              href={maps}
            >
              <MapPin size={18} />
              Como chegar
            </a>
            <Calendar />
          </div>
        </section>
        <Gifts pix={pix} />
        <section className={s.closing}>
          <Image
            unoptimized
            width={870}
            height={1160}
            src={folder + "casal-2.webp"}
            alt="Felipe e Mirella de mãos dadas na praia"
          />
          <div>
            <Art name="monograma" />
            <h2>Vamos celebrar juntos?</h2>
            {confirmation}
          </div>
        </section>
        {music && <Music src={music} />}
      </main>
    </>
  );
}
