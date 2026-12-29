"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import {
  Mail,
  MapPin,
  Gift,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Check,
  MessageCircle,
} from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import Countdown from "@/app/Countdown";
import { zone } from "@/lib/model";
import { asset, slug, type Settings, type Details } from "./settings";
import s from "./party.module.css";

function Title() {
  return (
    <header className={s.title}>
      <h1>JAMYLE</h1>
      <div className={s.age}>
        <i />
        15 ANOS
        <i />
      </div>
    </header>
  );
}
function Cover({ open }: { open: () => void }) {
  return (
    <div className={s.cover}>
      <div className={s.frame} aria-hidden>
        {[0, 1, 2, 3].map((n) => (
          <i key={n} />
        ))}
      </div>
      <img className={s.light} src={asset("lustre")} alt="" />
      <img className={s.light} src={asset("lustre")} alt="" />
      <div className={s.letter}>
        <Title />
        <button
          className={s.envelope}
          onClick={open}
          aria-label="Abrir envelope J15"
        >
          <img
            src={asset("carta")}
            fetchPriority="high"
            alt="Envelope com lacre J15"
          />
        </button>
        <button className={s.gold} onClick={open}>
          <Mail strokeWidth={1.5} /> Abrir convite
        </button>
      </div>
    </div>
  );
}
// Os quatro clipes compartilham um MP4 contínuo, sem faixas de áudio.
const intro = "/convites/jamyle/entrada/";

function Gallery({ photos }: { photos: string[] }) {
  const [index, set] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  function shift(step: number) {
    set((i) => (i + step + photos.length) % photos.length);
  }
  return (
    <section>
      <h2>Galeria</h2>
      <div className={s.gallery}>
        {photos.map((url, i) => (
          <button
            key={url}
            onClick={() => {
              set(i);
              dialog.current?.showModal();
            }}
          >
            <img
              loading="lazy"
              src={url}
              alt={"Ampliar foto " + (i + 1) + " de Jamyle"}
            />
          </button>
        ))}
      </div>
      <dialog
        className={s.zoom}
        ref={dialog}
        aria-label="Fotos de Jamyle"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}
      >
        <button aria-label="Fechar" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <img
          src={photos[index]}
          alt={"Jamyle, foto " + (index + 1)}
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const d = start.current - e.changedTouches[0].clientX;
            if (Math.abs(d) > 45) shift(Math.sign(d));
          }}
        />
        <div className="flex items-center justify-center gap-5">
          <button aria-label="Anterior" onClick={() => shift(-1)}>
            <ChevronLeft />
          </button>
          {index + 1} / {photos.length}
          <button aria-label="Próxima" onClick={() => shift(1)}>
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </section>
  );
}
function Gifts({ settings, qr }: { settings: Settings; qr: string | null }) {
  const { gifts, pix } = settings;
  const [gift, select] = useState<Settings["gifts"][number]>();
  const [message, set] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function show(item?: typeof gift) {
    select(item);
    set("");
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <section id="presentes">
      <img className={s.icon} src={asset("presente")} alt="" />
      <h2>Presentes</h2>
      {!gifts.length && !pix && (
        <p>Em breve, vou compartilhar minha lista de presentes aqui.</p>
      )}
      <div className={s.gifts}>
        {gifts.map((item, i) => (
          <article key={i}>
            <img src={item.image} loading="lazy" alt={item.name} />
            <h3>{item.name}</h3>
            <p>
              {item.price.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
            <button className={s.outline} onClick={() => show(item)}>
              Presentear
            </button>
          </article>
        ))}
      </div>
      {pix && (
        <button className={s.gold} onClick={() => show()}>
          Presentear via Pix
        </button>
      )}
      <dialog className={s.gift} ref={dialog} aria-label="Como presentear">
        <button aria-label="Fechar" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {gift && (
          <>
            <img src={gift.image} alt={gift.name} />
            <h3>{gift.name}</h3>
            <p>
              {gift.price.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>
            {gift.link && (
              <a
                className={s.gold}
                href={gift.link}
                target="_blank"
                rel="noreferrer"
              >
                Comprar presente
              </a>
            )}
            <a
              className={s.outline}
              href={
                "https://wa.me/5521964101687?text=" +
                encodeURIComponent(
                  "Olá, Jamyle! Quero te presentear com " +
                    gift.name +
                    ". Podemos combinar a entrega?",
                )
              }
            >
              <MessageCircle size={18} />
              Combinar pelo WhatsApp
            </a>
          </>
        )}
        {pix && qr && (
          <>
            <h3>Pix</h3>
            <img src={qr} alt="QR Code Pix" />
            <p>
              {pix.receiver} • {pix.city}
            </p>
            <p>{pix.key}</p>
            <button
              className={s.gold}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(pix.key);
                  set("Chave copiada!");
                } catch {
                  set("Selecione a chave acima para copiar.");
                }
              }}
            >
              {message ? <Check /> : <Copy />}Copiar chave
            </button>
            <p role="status">{message}</p>
          </>
        )}
      </dialog>
    </section>
  );
}
export default function Party({
  event,
  settings,
  qr,
}: {
  event: Details;
  settings: Settings;
  qr: string | null;
}) {
  const [phase, change] = useState("cover"),
    [playing, play] = useState(false),
    [failed, fail] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const main = useRef<HTMLDivElement>(null);
  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => fail(true));
    else player.pause();
  }
  function finish() {
    change((current) => (current === "film" ? "reveal" : current));
  }

  function open() {
    const movie = video.current;
    toggle();
    if (!movie || movie.error) {
      change("party");
      return;
    }
    // As duas reproduções precisam partir diretamente do gesto no iPhone.
    movie.muted = true;
    change("film");
    movie.play().catch(finish);
  }

  useEffect(() => {
    if (phase === "film") {
      const movie = video.current!;
      let lastTime = movie.currentTime;
      let lastProgress = performance.now();
      const timer = window.setInterval(() => {
        if (document.hidden || movie.currentTime !== lastTime) {
          lastProgress = performance.now();
          lastTime = movie.currentTime;
        } else if (performance.now() - lastProgress > 10000) {
          finish();
        }
      }, 1000);
      return () => window.clearInterval(timer);
    }
    if (phase === "reveal") {
      video.current?.pause();
      main.current?.focus({ preventScroll: true });
      const timer = window.setTimeout(() => change("party"), 650);
      return () => window.clearTimeout(timer);
    }
  }, [phase]);

  const day = new Date(event.at);
  const date = day.toLocaleDateString("pt-BR", {
    timeZone: zone,
    dateStyle: "long",
  });
  const hour = day
    .toLocaleTimeString("pt-BR", { timeZone: zone, timeStyle: "short" })
    .replace(":", "h");
  const address = [event.venue, event.address]
    .filter((v) => v && v !== "A definir")
    .join(" • ");
  return (
    <main className={s.root}>
      <audio
        loop
        ref={audio}
        preload="metadata"
        src={settings.music || intro + "musica.mp3?v=1aa6120d79"}
        onPlaying={() => {
          fail(false);
          play(true);
        }}
        onPause={() => play(false)}
        onError={() => {
          fail(true);
          play(false);
        }}
      />
      {phase !== "cover" && (
        <button
          className={s.sound}
          aria-label={playing ? "Pausar música" : "Tocar música"}
          onClick={toggle}
        >
          {playing ? <Volume2 /> : <VolumeX />}
          {failed && "Áudio indisponível"}
        </button>
      )}
      {phase !== "party" && (
        <div
          className={s.film}
          data-phase={phase}
          aria-hidden={phase !== "film"}
        >
          <div className={s.screen}>
            <video
              ref={video}
              src={intro + "abertura.mp4"}
              poster={intro + "inicio.webp"}
              preload="auto"
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              controls={false}
              onEnded={finish}
              onError={finish}
            />
            <span className={s.seal} aria-hidden="true">
              Jamyle
            </span>
          </div>
          {phase === "film" && (
            <button autoFocus className={s.outline} onClick={finish}>
              Pular abertura
            </button>
          )}
        </div>
      )}
      {phase === "cover" && <Cover open={open} />}
      {(phase === "reveal" || phase === "party") && (
        <div tabIndex={-1} ref={main} className={s.page}>
          <section className={s.hero}>
            <Title />
            <div className={s.portrait}>
              <img src={settings.gallery[0] || asset("baile")} alt="Jamyle" />
              <img src={asset("moldura")} alt="" />
            </div>
            <h2>
              Uma noite em <strong>Las Vegas</strong>
            </h2>
            <time dateTime={event.at}>
              {date} • {hour}
            </time>
            <p>
              Uma noite inesquecível está chegando. Quero celebrar meus 15 anos
              com você!
            </p>
            <nav>
              <RSVP
                id={event.id}
                slug={slug}
                limit={event.limit}
                preview={event.preview}
                closed={event.closed}
                autoOpenWhatsApp={false}
              />
              {event.closed && <p>Confirmações encerradas</p>}
              <a href="#local">
                <MapPin />
                Local da festa
              </a>
              <a href="#presentes">
                <Gift />
                Presentes
              </a>
            </nav>
          </section>
          <section className={s.timer}>
            <img
              className={s.icon}
              loading="lazy"
              src={asset("fichas")}
              alt=""
            />
            <h2>Contagem regressiva</h2>
            <Countdown at={event.at} ended="Chegou a nossa noite!" />
            <img className={s.dice} src={asset("dados")} alt="" />
          </section>
          <section id="local" className={s.ticket}>
            <figure>
              <img src={asset("vip")} loading="lazy" alt="" />
              <figcaption>VIP</figcaption>
            </figure>
            <div>
              <h2>Local da festa</h2>
              <p>{address || "Local a definir"}</p>
              {address && (
                <a
                  className={s.outline}
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(address)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir no Google Maps
                </a>
              )}
            </div>
          </section>
          <img className={s.icon} src={asset("naipes")} alt="" />
          {!!settings.gallery.length && <Gallery photos={settings.gallery} />}
          <section>
            <img className={s.icon} src={asset("cartas")} alt="" />
            <h2>Confirme sua presença</h2>
            {event.closed ? (
              <p>Confirmações encerradas</p>
            ) : (
              <RSVP
                id={event.id}
                slug={slug}
                limit={event.limit}
                preview={event.preview}
                autoOpenWhatsApp={false}
              />
            )}
          </section>
          <Gifts settings={settings} qr={qr} />
          <footer>
            <img className={s.icon} src={asset("monograma")} alt="J15" />
            Convite digital by MTS ARTS
          </footer>
        </div>
      )}
    </main>
  );
}
