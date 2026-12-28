"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  CalendarPlus,
  MapPin,
  Music2,
  Pause,
  Sparkles,
} from "lucide-react";
import RSVP from "@/app/invitation/RSVP";
import Countdown from "@/app/Countdown";
import { art, event, type DetailsView } from "./details";
import { calendar } from "./calendar";
import Opening from "./Opening";
import s from "./yasmin.module.css";
import artwork from "./artwork.json";
function Art({
  name,
  className = "",
  eager = false,
}: {
  name: string;
  className?: string;
  eager?: boolean;
}) {
  const [width, height] = (artwork as Record<string, number[]>)[name];
  return (
    <img
      className={className}
      src={art(name)}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
    />
  );
}
export default function Invitation({
  id = "",
  limit,
  closed = false,
  preview = false,
  info,
  media,
  response,
}: {
  id?: string;
  limit: number;
  closed?: boolean;
  preview?: boolean;
  info: DetailsView;
  media: { video: string | null; music: string | null };
  response?: ReactNode;
}) {
  const [opened, setOpened] = useState(false),
    [playing, setPlaying] = useState(false),
    [musicError, setMusicError] = useState(false),
    [effects, setEffects] = useState(true);
  const root = useRef<HTMLDivElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const musicWanted = useRef(true),
    musicPending = useRef(false);
  const open = useCallback(() => setOpened(true), []);
  const playMusic = useCallback(async () => {
    const element = audio.current;
    if (
      !element ||
      !musicWanted.current ||
      !element.paused ||
      musicPending.current
    )
      return;
    musicPending.current = true;
    try {
      await element.play();
      if (!musicWanted.current) element.pause();
      else setMusicError(false);
    } catch (error) {
      setPlaying(false);
      // Bloqueio de autoplay é esperado: o primeiro gesto tenta novamente.
      if (!(
        error instanceof DOMException &&
        ["NotAllowedError", "AbortError"].includes(error.name)
      ))
        setMusicError(true);
    } finally {
      musicPending.current = false;
    }
  }, []);
  useEffect(() => {
    if (!media.music) return;
    void playMusic();
    const unlock = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-music-control]")
      )
        return;
      if (event instanceof KeyboardEvent && !["Enter", " "].includes(event.key))
        return;
      if (musicWanted.current) void playMusic();
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("click", unlock, true);
    document.addEventListener("keydown", unlock, true);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("click", unlock, true);
      document.removeEventListener("keydown", unlock, true);
    };
  }, [media.music, playMusic]);
  useEffect(() => {
    if (opened) {
      window.scrollTo(0, 0);
      title.current?.focus({ preventScroll: true });
    }
  }, [opened]);
  useEffect(() => {
    if (
      !opened ||
      !effects ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let frame = 0;
    const update = () => {
      frame = 0;
      root.current?.style.setProperty(
        "--parallax",
        `${Math.min(scrollY, 700) * 0.025}px`,
      );
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      root.current?.style.setProperty("--parallax", "0px");
    };
  }, [opened, effects]);
  useEffect(() => {
    if (
      !opened ||
      !root.current ||
      !effects ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const nodes = root.current.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.08 },
    );
    for (const node of nodes) {
      if (node.getBoundingClientRect().top < innerHeight)
        node.dataset.visible = "true";
      observer.observe(node);
    }
    root.current.dataset.enhanced = "true";
    return () => observer.disconnect();
  }, [opened, effects]);
  function saveDate() {
    const href = URL.createObjectURL(
      new Blob([calendar(info)], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = href;
    link.download = "yasmym-15-anos.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 2000);
  }
  return (
    <div
      ref={root}
      className={s.page}
      data-open={opened}
      data-effects={effects ? "on" : "off"}
    >
      {media.music && (
        <audio
          ref={audio}
          src={media.music}
          preload="auto"
          loop
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setMusicError(true);
            setPlaying(false);
          }}
        />
      )}
      <div inert={!opened} aria-hidden={!opened}>
        <a className={s.skip} href="#presenca-yasmin">
          Ir para confirmar presença
        </a>
        <header className={s.header}>
          <a
            className={s.monogram}
            href="#inicio-yasmin"
            aria-label="Yasmym, início"
          >
            Y
          </a>
          <nav aria-label="Navegação do convite">
            <a href="#celebracao-yasmin">A celebração</a>
            <a href="#presenca-yasmin">
              Sua presença <ArrowDown size={13} aria-hidden />
            </a>
          </nav>
        </header>
        <main>
          <section
            id="inicio-yasmin"
            className={s.hero}
            aria-labelledby="yasmin-title"
          >
            <Art name="flores-esquerda" className={s.heroFlowersLeft} eager />
            <div className={s.heroCopy}>
              <Art name="numero-15" className={s.number} eager />
              <h1 id="yasmin-title" ref={title} tabIndex={-1}>
                {event.name}
              </h1>
              <p className={s.motto}>
                Um sonho, uma história,
                <br />
                um momento inesquecível.
              </p>
              <p className={s.heroDate}>
                {info.dateLabel} <span>·</span> {info.time}
              </p>
              <a href="#historia-yasmin" className={s.discover}>
                Um novo capítulo <ArrowDown size={16} aria-hidden />
              </a>
            </div>
            <div className={s.portrait}>
              <Art name="moldura" className={s.frame} eager />
              <img
                className={s.princess}
                src={art("princesa")}
                width="900"
                height="1200"
                alt="Princesa com vestido verde-esmeralda, bordados dourados e coroa"
                fetchPriority="high"
              />
            </div>
            <Art name="flores-direita" className={s.heroFlowersRight} eager />
            <div className={s.stars} aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: `${8 + ((i * 7) % 86)}%`,
                    top: `${7 + ((i * 17) % 84)}%`,
                    animationDelay: `${i * -0.8}s`,
                  }}
                />
              ))}
            </div>
          </section>
          <section
            id="historia-yasmin"
            className={s.story}
            aria-labelledby="story-title"
            data-reveal
          >
            <div className={s.book}>
              <Art name="livro" />
              <Art name="coroa" className={s.bookCrown} />
            </div>
            <div className={s.storyCopy}>
              <h2 id="story-title">
                Um novo capítulo
                <br />
                da minha história
              </h2>
              <p>
                Há 15 anos, começou a história de uma menina cheia de sonhos.
                Agora, um novo capítulo está prestes a começar, e quero você ao
                meu lado para celebrar esse momento tão especial.
              </p>
              <Art name="arabesco" className={s.arabesque} />
            </div>
          </section>
          <section
            className={s.countdown}
            aria-labelledby="countdown-title"
            data-reveal
          >
            <Art name="relogio" className={s.clock} />
            <div>
              <h2 id="countdown-title">Cada instante nos aproxima</h2>
              <p>Falta pouco para viver esse sonho.</p>
              <Countdown
                at={info.starts_at}
                ended="Chegou o grande dia! Vamos celebrar!"
              />
            </div>
          </section>
          <section
            id="celebracao-yasmin"
            className={s.celebration}
            aria-labelledby="celebration-title"
            data-reveal
          >
            <div className={s.scroll}>
              <Art name="pergaminho" />
              <div className={s.scrollCopy}>
                <h2 id="celebration-title">A celebração</h2>
                <time dateTime={info.starts_at}>{info.dateLabel}</time>
                <p className={s.weekday}>
                  {info.weekday} <span>·</span> {info.time}
                </p>
                <div className={s.fineLine} />
                <p className={s.venue}>{info.venue}</p>
                <p>{info.address}</p>
              </div>
            </div>
            <div className={s.meeting}>
              <h2>
                Uma noite
                <br />
                para guardar no coração
              </h2>
              <p>
                Reserve esse dia para celebrar comigo o início de uma nova
                história.
              </p>
              <button className={s.goldButton} type="button" onClick={saveDate}>
                <CalendarPlus size={18} aria-hidden /> Salvar na agenda
              </button>
              <Art name="petalas" className={s.petals} />
            </div>
          </section>
          <section
            className={s.location}
            aria-labelledby="location-title"
            data-reveal
          >
            <Art name="carruagem" className={s.carriage} />
            <div>
              <h2 id="location-title">O caminho para o nosso encontro</h2>
              <p className={s.venue}>{info.venue}</p>
              <p>{info.address}</p>
              {info.mapsUrl ? (
                <a
                  className={s.outlineButton}
                  href={info.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin size={17} aria-hidden /> Como chegar
                </a>
              ) : (
                <>
                  <button
                    className={s.outlineButton}
                    type="button"
                    disabled
                    aria-describedby="map-pending"
                  >
                    <MapPin size={17} aria-hidden /> Como chegar
                  </button>
                  <small id="map-pending">
                    A localização será disponibilizada em breve.
                  </small>
                </>
              )}
            </div>
            {info.mapsEmbedUrl && (
              <iframe
                className={s.map}
                title={`Mapa da localização — ${info.venue}`}
                src={info.mapsEmbedUrl}
                width="1000"
                height="340"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            )}
          </section>
          <section
            className={s.gifts}
            aria-labelledby="gifts-title"
            data-reveal
          >
            <div>
              <h2 id="gifts-title">
                O maior presente
                <br />é ter você aqui
              </h2>
              <p>
                Sua presença é o meu maior presente, mas, caso deseje me
                presentear, aqui estão algumas sugestões.
              </p>
              <ul>
                <li>Roupas: 36/M</li>
                <li>Calçados: 38/39</li>
                <li>Acessórios</li>
              </ul>
            </div>
            <Art name="presentes" className={s.giftArt} />
          </section>
          <section
            id="presenca-yasmin"
            className={s.response}
            aria-labelledby="response-title"
            data-reveal
          >
            <Art name="coroa" className={s.responseCrown} />
            <h2 id="response-title">Você faz parte deste sonho</h2>
            <p>Espero você para tornar essa noite inesquecível.</p>
            <p className={s.deadline}>
              Confirme sua presença até <strong>{info.deadlineLabel}</strong>.
            </p>
            {closed ? (
              <p role="status">
                O período de confirmação de presença foi encerrado.
              </p>
            ) : (
              (response ?? (
                <RSVP
                  id={id}
                  slug={event.slug}
                  limit={limit}
                  preview={preview}
                  autoOpenWhatsApp={false}
                />
              ))
            )}{" "}
            {preview && (
              <p className={s.previewNote}>
                Prévia para revisão. Nenhuma confirmação é enviada.
              </p>
            )}
          </section>
          <section className={s.finale} aria-labelledby="finale-title">
            <div data-reveal>
              <h2 id="finale-title">
                Minha história será ainda
                <br />
                mais especial com você nela.
              </h2>
              <p>Espero por você!</p>
              <span>Com carinho,</span>
              <p className={s.signature}>{event.name}</p>
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <span>
            {event.name} <i>·</i> 15 anos
          </span>
          <a href="/" aria-label="MTS Arts Convites">
            MTS Arts <small>CONVITES</small>
          </a>
        </footer>
      </div>
      <div className={s.floatingControls}>
        {media.music && (
          <button
            type="button"
            data-music-control
            aria-label={playing ? "Pausar música" : "Tocar música"}
            aria-pressed={playing}
            onClick={() => {
              musicWanted.current = !playing;
              if (playing) audio.current?.pause();
              else void playMusic();
            }}
          >
            {playing ? (
              <Pause size={17} aria-hidden />
            ) : (
              <Music2 size={17} aria-hidden />
            )}
            <span>{playing ? "Música ligada" : "Música"}</span>
          </button>
        )}
        {opened && (
          <button
            type="button"
            aria-label={effects ? "Pausar efeitos" : "Retomar efeitos"}
            aria-pressed={effects}
            onClick={() => setEffects(!effects)}
          >
            <Sparkles size={17} aria-hidden />
          </button>
        )}
      </div>
      {musicError && (
        <p className={s.musicError} role="status">
          Não foi possível tocar a música. Toque em Música para tentar
          novamente.
        </p>
      )}
      {!opened && (
        <Opening
          source={media.video}
          startMusic={() => {
            if (musicWanted.current) void playMusic();
          }}
          onOpen={open}
        />
      )}
    </div>
  );
}
