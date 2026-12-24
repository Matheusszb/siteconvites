"use client";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Gift,
  Heart,
  MapPin,
  Music2,
  Pause,
} from "lucide-react";
import {
  asset,
  directions,
  photos,
  routeBetween,
  wedding,
  type InvitationData,
  type Place,
} from "./details";
import Opening from "./Opening";
import Gallery from "./Gallery";
import Response from "./Response";
import GiftList from "./GiftList";
import { type GiftChoice } from "@/lib/lucilia-gifts";
import s from "./wedding.module.css";

function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      data-reveal
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
function Ornament() {
  return (
    <div className={s.ornament} aria-hidden="true">
      <span />
      <svg viewBox="0 0 70 30">
        <path d="M12 24C25 11 40 9 59 6M26 16C14 15 17 8 17 8c9 1 9 8 9 8Zm9-4c-8-3-6-9-6-9 8 1 6 9 6 9Zm10-3c-4-7 1-9 1-9 5 4-1 9-1 9ZM25 17c6 7 14 1 14 1-3-6-14-1-14-1Zm14-5c7 6 14 0 14 0-5-5-14 0-14 0Z" />
      </svg>
      <span />
    </div>
  );
}
function Countdown({ at }: { at: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const update = () =>
      setRemaining(
        Math.max(0, Math.floor((Date.parse(at) - Date.now()) / 1000)),
      );
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [at]);
  const values =
    remaining === null
      ? [null, null, null, null]
      : [
          Math.floor(remaining / 86400),
          Math.floor(remaining / 3600) % 24,
          Math.floor(remaining / 60) % 60,
          remaining % 60,
        ];
  return (
    <div
      className={s.countdown}
      role="timer"
      aria-live="off"
      aria-label={`Contagem regressiva para ${wedding.dateLabel}, às ${wedding.time}`}
    >
      {values.map((n, i) => (
        <div key={i}>
          <strong>{n === null ? "—" : String(n).padStart(2, "0")}</strong>
          <span>{["Dias", "Horas", "Minutos", "Segundos"][i]}</span>
        </div>
      ))}
      {remaining === 0 && <p>Chegou o nosso grande dia!</p>}
    </div>
  );
}
function PlaceMap({ place, title }: { place: Place; title: string }) {
  const p = place.coordinates;
  if (!p)
    return (
      <p className={s.locationPending}>
        <MapPin size={15} />
        Localização completa em breve.
      </p>
    );
  const bbox = [
    p.lng - 0.008,
    p.lat - 0.005,
    p.lng + 0.008,
    p.lat + 0.005,
  ].join(",");
  return (
    <iframe
      className={s.map}
      title={`Mapa da ${title.toLowerCase()}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${p.lat}%2C${p.lng}`}
    />
  );
}
function Gifts({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false),
    [manual, setManual] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 4000);
    return () => clearTimeout(t);
  }, [copied]);
  useEffect(() => {
    if (manual) {
      input.current?.focus();
      input.current?.select();
    }
  }, [manual]);
  return (
    <section
      id="presentes"
      className={`${s.gifts} ${s.section}`}
      aria-labelledby="gifts-title"
    >
      <Reveal className={`${s.container} ${s.giftLayout}`}>
        <div className={s.giftArt}>
          <Image
            src={asset("presente.webp")}
            alt="Caixa de presente marfim com laço azul-marinho e ramo de oliveira"
            width={1262}
            height={1199}
            sizes="(max-width:700px) 65vw, 380px"
          />
        </div>
        <div>
          <h2 id="gifts-title">Presenteie os noivos</h2>
          <span className={s.goldLine} />
          <p>
            Sua presença é o nosso maior presente. Mas, caso queira nos
            presentear e contribuir com o início dessa nova etapa,
            disponibilizamos uma forma especial de receber o seu carinho.
          </p>
          <div className={s.pix}>
            <div>
              <span>Chave Pix</span>
              <strong>{wedding.pix}</strong>
            </div>
            <button
              className={s.primary}
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(wedding.pix);
                  setCopied(true);
                  setManual(false);
                } catch {
                  setManual(true);
                }
              }}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}{" "}
              {copied ? "Chave copiada!" : "Copiar chave Pix"}
            </button>
          </div>
          <p className={s.copyFeedback} role="status">
            {copied ? "Pronto! Cole a chave no aplicativo do seu banco." : ""}
          </p>
          {manual && (
            <label className={s.manualCopy}>
              Selecione e copie a chave Pix
              <input
                ref={input}
                value={wedding.pix}
                readOnly
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
          {wedding.pixQrImage && (
            <Image
              src={wedding.pixQrImage}
              alt="QR Code Pix dos noivos"
              width={240}
              height={240}
            />
          )}
          {wedding.giftList && (
            <a
              className={s.outline}
              href={wedding.giftList}
              target="_blank"
              rel="noreferrer"
            >
              Ver lista de presentes
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </Reveal>
      <GiftList selected={selected} onSelect={onSelect} />
    </section>
  );
}
const links = [
  { href: "#historia", label: "Nossa história" },
  { href: "#grande-dia", label: "O grande dia" },
  { href: "#presentes", label: "Presentes" },
  { href: "#presenca", label: "Confirme sua presença" },
];
export default function Invitation({
  data,
  preview = false,
}: {
  data: InvitationData;
  preview?: boolean;
}) {
  const [opened, setOpened] = useState(false),
    [playing, setPlaying] = useState(false),
    [audioError, setAudioError] = useState("");
  const [giftChoice, setGiftChoice] = useState<GiftChoice>("later");
  const [giftId, setGiftId] = useState("");
  function changeGift(choice: GiftChoice, id: string) {
    setGiftChoice(choice);
    setGiftId(id);
  }
  const audio = useRef<HTMLAudioElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const parallax = useTransform(scrollYProgress, [0, 1], [0, 35]);
  const open = useCallback(() => {
    setOpened(true);
  }, []);
  const startMusic = useCallback(() => {
    if (wedding.music && audio.current) {
      audio.current.volume = 0.4;
      void audio.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }, []);
  useEffect(() => {
    if (opened) heading.current?.focus({ preventScroll: true });
  }, [opened]);
  useEffect(() => {
    const previous = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = reduced ? "auto" : "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = previous;
    };
  }, [reduced]);
  const route = routeBetween(wedding.ceremony, wedding.reception);
  return (
    <div className={s.wedding}>
      {!opened && <Opening onOpen={open} onStart={startMusic} />}
      <div inert={!opened}>
        <a className={s.skipLink} href="#conteudo">
          Pular para o convite
        </a>
        <header className={s.header}>
          <a
            className={s.logo}
            href="#inicio"
            aria-label="Lucília e Pedro Henrique, início"
          >
            LP
          </a>
          <nav aria-label="Navegação do convite">
            {links.map((l, i) => (
              <a className={i === 3 ? s.navCta : ""} key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <a className={s.mobileHeaderCta} href="#presenca">
            Confirme sua presença
            <ArrowUpRight size={14} />
          </a>
        </header>
        <main id="conteudo">
          <section
            ref={hero}
            id="inicio"
            className={s.hero}
            aria-labelledby="couple-name"
          >
            <div className={`${s.container} ${s.heroLayout}`}>
              <div className={s.heroText}>
                <p className={s.announcement}>Vamos nos casar!</p>
                <h1 id="couple-name" ref={heading} tabIndex={-1}>
                  Lucília <span>&</span>
                  <br />
                  Pedro Henrique
                </h1>
                <Ornament />
                <p className={s.heroDate}>{wedding.dateLabel}</p>
                <p className={s.heroTime}>Sábado, às {wedding.time}.</p>
              </div>
              <div className={s.portraitFrame}>
                <motion.div
                  className={s.portrait}
                  style={{ y: reduced ? 0 : parallax }}
                >
                  <Image
                    src={asset("ensaio.webp")}
                    alt="Lucília e Pedro Henrique juntos em um jardim, à luz dourada"
                    width={1086}
                    height={1448}
                    sizes="(max-width:700px) 80vw, 450px"
                    preload
                  />
                </motion.div>
                <Image
                  className={s.heroFlowers}
                  src={asset("flores.webp")}
                  alt=""
                  width={1284}
                  height={1198}
                  sizes="240px"
                />
              </div>
              <div className={s.heroActions}>
                <a className={s.primary} href="#presenca">
                  Confirmar presença
                </a>
                <a className={s.outline} href="#presentes">
                  Presentear os noivos
                </a>
                <a className={s.outline} href="#locais">
                  <MapPin size={15} />
                  Ver localizações
                </a>
              </div>
            </div>
            <a
              className={s.scrollHint}
              href="#versiculo"
              aria-label="Descobrir o convite"
            >
              <ArrowDown size={17} />
            </a>
          </section>
          <section
            id="versiculo"
            className={s.verse}
            aria-label="Versículo bíblico"
          >
            <Image
              src={asset("aliancas.webp")}
              alt="Alianças douradas sobre seda marfim, ao lado de uma rosa branca"
              fill
              sizes="100vw"
            />
            <Reveal className={`${s.container} ${s.verseLayout}`}>
              <blockquote>
                <p>
                  “Para que todos vejam, e saibam, e considerem, e juntamente
                  entendam que a mão do Senhor fez isso.”
                </p>
                <cite>Isaías 41:20</cite>
              </blockquote>
            </Reveal>
          </section>
          <section
            id="historia"
            className={`${s.story} ${s.section}`}
            aria-labelledby="story-title"
          >
            <div className={s.container}>
              <Reveal className={s.storyLayout}>
                <div className={s.storyPortrait}>
                  <Image
                    src={asset("foto-9.webp")}
                    alt="Lucília e Pedro Henrique trocando um olhar carinhoso"
                    width={photos.find((p) => p.src === "foto-9.webp")!.width}
                    height={photos.find((p) => p.src === "foto-9.webp")!.height}
                    sizes="(max-width:700px) 85vw, 400px"
                  />
                  <span aria-hidden="true">nós, sempre.</span>
                </div>
                <div className={s.storyText}>
                  <h2 id="story-title">Nossa história</h2>
                  <span className={s.goldLine} />
                  {wedding.story.map((p) => (
                    <p key={p.slice(0, 20)}>{p}</p>
                  ))}
                  <Ornament />
                  <p className={s.scriptNote}>O melhor ainda está por vir.</p>
                </div>
              </Reveal>
              <Reveal>
                <Gallery />
              </Reveal>
            </div>
          </section>
          <section
            id="grande-dia"
            className={s.bigDay}
            aria-labelledby="day-title"
          >
            <Reveal>
              <h2 id="day-title">O grande dia</h2>
              <Ornament />
            </Reveal>
            <div className={s.countdownBand}>
              <h3>Cada segundo nos aproxima.</h3>
              <Countdown at={data.starts_at} />
            </div>
            <div id="locais" className={`${s.container} ${s.locations}`}>
              {[
                {
                  title: "Cerimônia",
                  image: "igreja.webp",
                  width: 1536,
                  height: 1024,
                  place: wedding.ceremony,
                  time: `${wedding.dateLabel} · ${wedding.time}`,
                },
                {
                  title: "Recepção",
                  image: "recepcao.webp",
                  width: 1086,
                  height: 1448,
                  place: wedding.reception,
                  time: "Após a cerimônia.",
                },
              ].map((item, i) => (
                <Reveal key={item.title} className={s.location}>
                  <div className={s.venueArt}>
                    <Image
                      src={asset(item.image)}
                      alt={
                        i === 0
                          ? "Ilustração em aquarela da igreja com palmeiras"
                          : "Ilustração em aquarela do salão da recepção"
                      }
                      width={item.width}
                      height={item.height}
                      sizes="(max-width:700px) 88vw, 520px"
                    />
                  </div>
                  <h3>{item.title}</h3>
                  <p className={s.venueName}>{item.place.name}</p>
                  <p className={s.venueTime}>{item.time}</p>
                  <address>
                    {item.place.address}
                    <br />
                    {item.place.district}
                    {item.place.city && (
                      <>
                        <br />
                        {item.place.city}
                        {item.place.state ? ` — ${item.place.state}` : ""}
                      </>
                    )}
                  </address>
                  <PlaceMap place={item.place} title={item.title} />
                  {directions(item.place) && (
                    <a
                      className={s.outline}
                      href={directions(item.place)!}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={16} />
                      Como chegar
                      <ArrowUpRight size={15} />
                    </a>
                  )}
                  {i === 1 && route && (
                    <a
                      className={s.textLink}
                      href={route}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ver rota da cerimônia à recepção
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </Reveal>
              ))}
            </div>
          </section>
          <Gifts
            selected={giftId}
            onSelect={(id) => changeGift("planned", id)}
          />
          <section
            id="presenca"
            className={`${s.rsvp} ${s.section}`}
            aria-labelledby="rsvp-title"
          >
            <div className={`${s.container} ${s.rsvpLayout}`}>
              <Reveal className={s.rsvpIntro}>
                <h2 id="rsvp-title">
                  Confirme sua
                  <br />
                  presença
                </h2>
                <span className={s.goldLine} />
                <p>
                  Ter você ao nosso lado tornará este dia ainda mais especial.
                </p>
                <p>
                  Conte para nós quem vem celebrar esse novo capítulo da nossa
                  história.
                </p>
                {wedding.rsvpDeadline && (
                  <p className={s.deadline}>
                    Confirme até{" "}
                    {new Date(wedding.rsvpDeadline).toLocaleDateString(
                      "pt-BR",
                      { timeZone: wedding.timezone },
                    )}
                    .
                  </p>
                )}
                <Image
                  className={s.rsvpMonogram}
                  src={asset("monograma.webp")}
                  alt="Monograma dourado LP com ramos de oliveira"
                  width={1536}
                  height={1024}
                  sizes="150px"
                />
              </Reveal>
              <Response
                data={data}
                preview={preview}
                giftChoice={giftChoice}
                giftId={giftId}
                onGiftChange={changeGift}
              />
            </div>
          </section>
          <section
            className={`${s.closing} ${s.section}`}
            aria-label="Com amor, Lucília e Pedro Henrique"
          >
            <Reveal className={s.closingInner}>
              <Ornament />
              <div className={s.closingPhoto}>
                <Image
                  src={asset("foto-7.webp")}
                  alt="Lucília e Pedro Henrique sorrindo um para o outro"
                  width={photos.find((p) => p.src === "foto-7.webp")!.width}
                  height={photos.find((p) => p.src === "foto-7.webp")!.height}
                  sizes="(max-width:700px) 86vw, 570px"
                />
              </div>
              <p>
                Com amor, esperamos por você para celebrar o início do nosso
                para sempre.
              </p>
              <h2>
                Lucília <span>&</span> Pedro Henrique
              </h2>
              <p className={s.closingDate}>{wedding.shortDate}</p>
              <Ornament />
            </Reveal>
          </section>
        </main>
        <footer className={s.footer}>
          <nav aria-label="Navegação final">
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <p>
            Desenvolvido por <strong>MTS ARTS.</strong>
          </p>
          <a className={s.coupleAccess} href="/login">
            Área dos noivos
          </a>
        </footer>
        <nav className={s.mobileNav} aria-label="Acesso rápido">
          <a href="#historia">
            <Heart size={17} />
            História
          </a>
          <a href="#locais">
            <MapPin size={17} />
            Locais
          </a>
          <a href="#presentes">
            <Gift size={17} />
            Presentes
          </a>
          <a href="#presenca">
            <Check size={17} />
            Presença
          </a>
        </nav>
        {wedding.music && (
          <>
            <audio
              ref={audio}
              src={wedding.music}
              loop
              preload="metadata"
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => {
                setAudioError("Música indisponível no momento.");
                setPlaying(false);
              }}
            />
            <button
              type="button"
              className={s.music}
              aria-label={playing ? "Pausar música" : "Ativar música"}
              aria-pressed={playing}
              onClick={async () => {
                if (playing) {
                  audio.current?.pause();
                  setPlaying(false);
                } else {
                  try {
                    await audio.current?.play();
                    setPlaying(true);
                    setAudioError("");
                  } catch {
                    setAudioError(
                      "Não foi possível reproduzir. Tente novamente.",
                    );
                  }
                }
              }}
            >
              {playing ? <Pause size={18} /> : <Music2 size={18} />}
            </button>
          </>
        )}
        {audioError && (
          <p className={s.audioError} role="status">
            {audioError}
          </p>
        )}
      </div>
    </div>
  );
}
