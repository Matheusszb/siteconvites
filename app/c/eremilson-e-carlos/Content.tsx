import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  Sunrise,
  PartyPopper,
  GlassWater,
  CalendarPlus,
  MapPin,
  Map,
  Share2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  Copy,
  Navigation,
  TicketCheck,
} from "lucide-react";
import { area, art, media, files, scenes, when, type Party } from "./details";
import { Leaves, Mark, Ornament, Sparkles } from "./Art";
import { beachSlug } from "@/lib/beach";
import { site, accepting } from "@/lib/model";
import Countdown from "@/app/Countdown";
import Response from "./Response";
import s from "./birthday.module.css";

const house = files.filter((f) => /^casa-\d+\.webp$/.test(f)).map(media);
function Gallery({ items, title }: { items: string[]; title: string }) {
  const [active, set] = useState(0),
    dialog = useRef<HTMLDialogElement>(null),
    touch = useRef(0);
  const shift = (delta: number) =>
    set((i) => (i + delta + items.length) % items.length);
  const picture = (
    <img
      key={active}
      loading="lazy"
      src={items[active]}
      alt={title + ", foto " + (active + 1) + " de " + items.length}
    />
  );
  const controls = items.length > 1 && (
    <div className={s.controls}>
      <button aria-label="Foto anterior" onClick={() => shift(-1)}>
        <ChevronLeft />
      </button>
      {items.map((file, i) => (
        <button
          key={file}
          aria-label={"Foto " + (i + 1)}
          aria-current={i === active}
          onClick={() => set(i)}
        />
      ))}
      <button aria-label="Próxima foto" onClick={() => shift(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <div
      className={s.gallery}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") shift(-1);
        if (e.key === "ArrowRight") shift(1);
      }}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) shift(dx > 0 ? -1 : 1);
      }}
    >
      <button
        className={s.enlarge}
        aria-label={"Ampliar galeria · " + title}
        onClick={() => dialog.current?.showModal()}
      >
        {picture}
        <ZoomIn />
      </button>
      {controls}
      <dialog className={s.lightbox} ref={dialog} aria-label={title}>
        <button
          className={s.circle}
          aria-label="Fechar galeria"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {picture}
        {controls}
      </dialog>
    </div>
  );
}
function Gift() {
  const [open, set] = useState(false);
  return (
    <section className={s.gift}>
      <button
        onClick={() => set(!open)}
        aria-expanded={open}
        aria-label={open ? "Fechar presente" : "Toque para descobrir"}
      >
        <span className={s.box}>
          <img loading="lazy" src={art("presente-fechado")} alt="" />
          <img loading="lazy" src={art("presente-aberto")} alt="" />
          {open && <Sparkles />}
        </span>
        {!open && <span className={s.label}>Toque para descobrir</span>}
      </button>
      {open && (
        <div role="status">
          <h2>Sua presença já é um grande presente!</h2>
          <p>
            Mas, caso queira nos presentear, fique à vontade para escolher algo
            especial.
          </p>
        </div>
      )}
    </section>
  );
}
function calendar(e: Party) {
  const utc = (at: Date) =>
    at
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z/, "Z");
  const place = (e.venue + ", " + e.address)
    .replace(/[\\,;]/g, "\\$&")
    .replace(/[\r\n]+/g, " ");
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MTS Arts//Convites//PT-BR",
    "BEGIN:VEVENT",
    "UID:" + beachSlug + "@mtsarts.com.br",
    "DTSTAMP:" + utc(new Date()),
    "DTSTART:" + utc(new Date(e.starts_at)),
    "SUMMARY:Aniversário de Eremilson & Carlos",
    "LOCATION:" + place,
    ...(e.location ? ["GEO:" + e.location.coordinates.replace(",", ";")] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: "text/calendar;charset=utf-8" }),
  );
  a.download = beachSlug + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export default function Details({
  e,
  preview,
  demo,
  replay,
}: {
  e: Party;
  preview: boolean;
  demo?: React.ReactNode;
  replay: () => void;
}) {
  const { date, day, hour } = when(e.starts_at);
  const panel = useRef<HTMLDialogElement>(null),
    container = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState(""),
    [floating, setFloat] = useState(false);
  const address = e.address.trim() === area ? "" : e.address.trim(),
    pin = !demo && e.location,
    q = encodeURIComponent(pin ? pin.coordinates : address);
  const open = !demo && (preview || accepting(e));
  function show() {
    panel.current?.showModal();
    panel.current?.scrollTo(0, 0);
  }
  async function share(location = false) {
    const url = preview ? window.location.href : site + "/c/" + beachSlug;
    try {
      if (!location && navigator.share) {
        await navigator.share({ title: "Eremilson & Carlos", url });
        return;
      }
      await navigator.clipboard.writeText(location ? address : url);
      setNotice(location ? "Endereço copiado." : "Link copiado.");
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        window.prompt("Copie o texto abaixo", location ? address : url);
    }
  }
  useEffect(() => {
    const root = container.current!;
    const venue = root.querySelector("." + s.venue);
    function scroll() {
      const rect = venue?.getBoundingClientRect();
      const nearMap =
        rect &&
        rect.top < window.innerHeight &&
        rect.bottom > window.innerHeight - 110;
      setFloat(
        window.scrollY > window.innerHeight * 0.65 &&
          !nearMap &&
          root.getBoundingClientRect().bottom > window.innerHeight + 170,
      );
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add(s.appear);
          observer.unobserve(entry.target);
        }
    });
    root
      .querySelectorAll("section:not(:first-child)")
      .forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  const program = [
    {
      icon: Sunrise,
      time: "Pela manhã",
      heading: "Aproveite o dia",
      copy: "Chegue cedo e venha aproveitar a piscina, a praia e bons momentos conosco.",
    },
    {
      icon: PartyPopper,
      time: hour,
      heading: "Início da celebração",
      copy: "É hora de celebrar nossos aniversários ao lado de pessoas especiais.",
    },
    {
      icon: GlassWater,
      time: "Três brindes",
      heading: "Um momento especial",
      copy: "Dois aniversários e uma surpresa que queremos compartilhar com vocês.",
    },
  ];
  return (
    <div ref={container}>
      <section className={s.cover}>
        <Leaves />
        <div className={s.pass}>
          <div>
            <Mark />
            <span className={s.label}>Convite especial</span>
            <h1>
              Três brindes
              <br />à beira-mar
            </h1>
            <Ornament />
            <p>Eremilson Moura {!demo && <em>— 33 anos</em>}</p>
            <p>Carlos A Botella {!demo && <em>— 62 anos</em>}</p>
          </div>
          <div>
            <time dateTime={e.starts_at}>
              {date}
              <br />
              {day} • {hour}
            </time>
            <p>
              {e.venue} · {demo ? "Praia do Forte" : "Porto das Dunas"}
            </p>
          </div>
        </div>
        <button
          className={s.gold}
          onClick={() =>
            document.getElementById("detalhes")?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          Descobrir todos os detalhes
          <ArrowDown />
        </button>
      </section>
      <div className={s.paper} id="detalhes">
        <section className={s.letter}>
          <Ornament />
          <h2>A vida é feita de momentos, histórias e pessoas especiais.</h2>
          <p>
            Neste dia, queremos celebrar mais um capítulo das nossas vidas ao
            lado de quem torna nossa caminhada ainda mais especial.
          </p>
          <p>
            Preparamos um dia de alegria, piscina, praia, boas conversas e três
            brindes inesquecíveis.
          </p>
          <p>
            E temos uma novidade muito especial para compartilhar com vocês.
          </p>
          <p>Esperamos sua presença!</p>
          <h3>Eremilson &amp; Carlos</h3>
        </section>
        <section className={s.clock}>
          <img loading="lazy" src={demo ? art("praia") : scenes[0]} alt="" />
          <h2>Contando os dias para brindarmos juntos</h2>
          <Countdown at={e.starts_at} ended="Chegou o grande dia!" />
          {!demo && (
            <button className={s.outline} onClick={() => calendar(e)}>
              <CalendarPlus />
              Adicionar ao calendário
            </button>
          )}
        </section>
        <section className={s.plan}>
          <img loading="lazy" src={demo ? art("piscina") : scenes[2]} alt="" />
          <div>
            <h2>Programação da festa</h2>
            {program.map((item) => (
              <article key={item.time}>
                <item.icon />
                <div>
                  <span className={s.label}>{item.time}</span>
                  <h3>{item.heading}</h3>
                  <p>{item.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className={s.venue}>
          <MapPin />
          <h2>
            Nosso encontro será em {demo ? "Praia do Forte" : "Porto das Dunas"}
          </h2>
          <p className={s.venueName}>
            {e.venue}
            {!pin &&
              (demo ? " · Mata de São João, Bahia" : " · Aquiraz, Ceará")}
          </p>
          {address ? (
            <>
              <p className={s.address}>{address}</p>
              {pin && (
                <iframe
                  className={s.locationMap}
                  title="Mapa da casa de praia em Porto das Dunas"
                  src={
                    "https://maps.google.com/maps?q=" +
                    q +
                    "&z=16&hl=pt-BR&output=embed"
                  }
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  allowFullScreen
                />
              )}
              <div className={pin ? s.directions : s.actions}>
                <a
                  className={s.outline}
                  href={
                    pin
                      ? "https://www.google.com/maps/dir/?api=1&destination=" +
                        q
                      : "https://www.google.com/maps/search/?api=1&query=" + q
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin />
                  Google Maps
                </a>
                <a
                  className={s.outline}
                  href={
                    "https://www.waze.com/ul?" +
                    (pin ? "ll=" : "q=") +
                    q +
                    "&navigate=yes"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation />
                  Waze
                </a>
                {pin && (
                  <a
                    className={s.outline}
                    href={pin.apple}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Map />
                    Apple Maps
                  </a>
                )}
                <button className={s.outline} onClick={() => share(true)}>
                  <Copy />
                  Copiar endereço
                </button>
              </div>
              <span className={s.copyNotice} role="status">
                {notice.startsWith("Endereço") && notice}
              </span>
            </>
          ) : (
            <p>A localização completa será disponibilizada em breve.</p>
          )}
          {demo ? null : house.length ? (
            <Gallery items={house} title="Casa de praia" />
          ) : (
            <a
              className={s.outline}
              href="https://www.airbnb.com.br/rooms/18499529"
              target="_blank"
              rel="noreferrer"
            >
              Ver fotos da casa no Airbnb
            </a>
          )}
        </section>
        <Gift />
      </div>
      <section className={s.end}>
        <Mark />
        <h2>Esperamos sua presença!</h2>
        {demo ??
          (open ? (
            <button className={s.gold} onClick={show}>
              Confirmar minha presença <TicketCheck />
            </button>
          ) : (
            <p>Confirmações encerradas.</p>
          ))}
        <div className={s.actions}>
          <button onClick={() => share()}>
            <Share2 />
            Compartilhar convite
          </button>
          <button onClick={replay}>
            <RotateCcw />
            Rever a abertura
          </button>
        </div>
        <span role="status">{notice.startsWith("Link") && notice}</span>
      </section>
      {floating && open && (
        <button
          className={s.float}
          onClick={show}
          aria-label="Confirmar presença"
        >
          <TicketCheck />
        </button>
      )}
      {!demo && <Response panel={panel} preview={preview} e={e} />}
    </div>
  );
}
