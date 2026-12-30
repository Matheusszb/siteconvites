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
  Ban,
  Shirt,
} from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import Countdown from "@/app/Countdown";
import { zone } from "@/lib/model";
import {
  asset,
  initialPhotos,
  slug,
  type Settings,
  type Details,
} from "./settings";
import s from "./party.module.css";

function DressCode() {
  return (
    <section
      id="dress-code"
      className={s.dressCode}
      aria-labelledby="dress-title"
    >
      <h2 id="dress-title">
        <span aria-hidden="true">✨</span> DRESS CODE
      </h2>
      <img src={asset("traje")} width={257} height={330} alt="" />
      <h3>Traje Esporte Fino</h3>
      <p>
        Pedimos gentilmente que os convidados não utilizem roupas nas cores{" "}
        <strong>vermelho e prata</strong>.
      </p>
      <div className={s.swatches} aria-hidden="true">
        <span>
          <Ban />
        </span>
        <span>
          <Ban />
        </span>
      </div>
    </section>
  );
}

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
  const key = pix?.key;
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
      <dl className={s.suggestions}>
        <div>
          <dt>Acessórios</dt>
          <dd>Prata</dd>
        </div>
        <div>
          <dt>Livros</dt>
          <dd>Terror e romance</dd>
        </div>
        <div>
          <dt>Roupas</dt>
          <dd>Short ou calça 38 · Blusa M</dd>
        </div>
        <div>
          <dt>Sapato</dt>
          <dd>38</dd>
        </div>
        <div>
          <dt>Perfumes</dt>
          <dd>Boticário e WePink</dd>
        </div>
      </dl>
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
      {key && (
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
        {key && (
          <>
            <h3>Pix</h3>
            {pix && qr && (
              <>
                <img src={qr} alt="QR Code Pix" />
                <p>
                  {pix.receiver} • {pix.city}
                </p>
              </>
            )}
            <p>
              Chave Pix <strong className={s.pixKey}>{key}</strong>
            </p>
            <button
              className={s.gold}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(key);
                  set("Chave copiada!");
                } catch {
                  set("Selecione a chave acima para copiar.");
                }
              }}
            >
              {message === "Chave copiada!" ? <Check /> : <Copy />} Copiar chave
              Pix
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
    [portrait, showPortrait] = useState(false),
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
    if (phase === "film" && portrait) {
      const timer = window.setTimeout(finish, 3800);
      return () => window.clearTimeout(timer);
    }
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
  }, [phase, portrait]);

  const day = new Date(event.at);
  const date = day.toLocaleDateString("pt-BR", {
    timeZone: zone,
    dateStyle: "long",
  });
  const hour = day
    .toLocaleTimeString("pt-BR", { timeZone: zone, timeStyle: "short" })
    .replace(":", "h");
  const [cover] = settings.gallery;
  const portraitPhoto =
    !cover || cover === asset(initialPhotos[0])
      ? intro + "retrato-0439.webp"
      : cover;
  const venue = event.venue === "A definir" ? "" : event.venue;
  const address = event.address === "A definir" ? "" : event.address;
  const place = [venue, address].filter(Boolean).join(", ");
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
              src={intro + "abertura.mp4?v=letreiro"}
              poster={intro + "inicio.webp"}
              preload="auto"
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              controls={false}
              onEnded={() => showPortrait(true)}
              onError={finish}
            />
            <span className={s.seal} aria-hidden="true">
              Jamyle
            </span>
            <img
              data-show={portrait}
              className={s.finalPhoto}
              src={intro + "retrato.png"}
              alt="Jamyle, 15 anos"
            />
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
              <img src={portraitPhoto} alt="Jamyle" />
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
              <a href="#local">
                <MapPin />
                Local da festa
              </a>
              <a href="#presentes">
                <Gift />
                Presentes
              </a>
              <a className={s.dressLink} href="#dress-code">
                <Shirt />
                Dress Code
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
              {venue && <strong>{venue}</strong>}
              <p>{address || "Local a definir"}</p>
              {place && (
                <a
                  className={s.outline}
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(place)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir no Google Maps
                </a>
              )}
            </div>
          </section>
          <DressCode />
          <section className={s.rsvp}>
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
          <img className={s.icon} src={asset("naipes")} alt="" />
          {!!settings.gallery.length && <Gallery photos={settings.gallery} />}
          <img className={s.icon} src={asset("cartas")} alt="" />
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
