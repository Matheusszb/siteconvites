import {
  ChevronDown,
  ChevronUp,
  MapPin,
  CalendarDays,
  MailCheck,
  Gift,
  ArrowUpRight,
} from "lucide-react";
import Image from "next/image";
import { date, zone } from "@/lib/model";
import catalog from "@/lib/catalog.json";
import Countdown from "@/app/Countdown";
import Intro from "@/app/invitation/Intro";
import { Modal } from "@/app/forms";
import {
  CalendarLink,
  CalendarMonth,
  CopyAddress,
  Confirm,
  Revelations,
  Jump,
} from "./Interactive";
import { Details, folder, message, slug, View } from "./details";
import "@fontsource/great-vibes/latin-400.css";
import s from "./wedding.module.css";
const art = {
  top: "peonia-superior",
  base: "peonia-inferior",
  right: "folhagem-01",
  left: "folhagem-02",
  seal: "monograma",
};
function Art({
  part,
  eager = false,
}: {
  part: keyof typeof art;
  eager?: boolean;
}) {
  const seal = part === "seal";
  return (
    <Image
      src={folder + art[part] + ".webp"}
      unoptimized
      className={s[part]}
      alt={seal ? "V & T" : ""}
      width={seal ? 1086 : 1254}
      height={seal ? 1448 : 1254}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
    />
  );
}
function Divider() {
  return (
    <span aria-hidden className={s.divider}>
      <i />
    </span>
  );
}
function Cover({ at, view }: { at: string; view: View }) {
  const still = view === "frame" || view === "share";
  return (
    <section className={s.first} id="capa" aria-label="Capa">
      <div className={s.scene} data-cover>
        <div className={s.frame} />
        <Art part="top" eager />
        <Art part="right" eager />
        <Art part="left" eager />
        <Art part="base" eager />
        <Art part="seal" eager />
        <p className={s.caption}>Nosso casamento</p>
        <h1>
          <span>Valéria</span> <em>&amp;</em> <span>Thiago</span>
        </h1>
        <div className={s.when}>
          <Divider />
          <time dateTime={at}>{date(at).replaceAll("/", ".")}</time>
        </div>
        {!still && (
          <Jump
            className={s.continue}
            href="#celebracao"
            aria-label="Ver detalhes do casamento"
          >
            <ChevronDown strokeWidth={1.2} />
          </Jump>
        )}
      </div>
    </section>
  );
}
export default function Wedding({
  e,
  preview,
  demo,
  view = "intro",
}: {
  e: Details;
  preview: boolean;
  demo?: { opening: string; response: React.ReactNode };
  view?: View;
}) {
  const start = new Date(e.starts_at);
  const day = start.toLocaleDateString("pt-BR", {
    weekday: "long",
    timeZone: zone,
  });
  const long = start.toLocaleDateString("pt-BR", {
    dateStyle: "long",
    timeZone: zone,
  });
  const time = start
    .toLocaleTimeString("pt-BR", { timeStyle: "short", timeZone: zone })
    .replace(":", "h");
  const stamp = date(e.starts_at).replaceAll("/", ".");
  const media = (file: string) =>
    (catalog as Record<string, string[]>)[slug]?.includes(file)
      ? folder + file
      : undefined;
  const still = view === "frame" || view === "share";
  const opening = demo ? demo.opening : media("abertura.mp4");
  return (
    <main
      className={s.wedding}
      data-view={view}
      data-demo={demo ? "" : undefined}
    >
      <article
        className={s.paper}
        data-film={(view === "intro" && opening) || undefined}
      >
        {!still && (
          <Intro
            poster={
              view === "intro" ? folder + "envelope-fechado.webp" : undefined
            }
            video={opening}
            music={demo ? undefined : media("musica.mp3")}
            demo={!!demo}
          />
        )}
        <Cover at={e.starts_at} view={view} />
        {!still && (
          <>
            <Revelations />
            <div className={s.story}>
              <section id="celebracao" className={s.verse}>
                <Art part="right" />
                <blockquote data-reveal>
                  “Para que todos vejam e saibam, considerem e juntamente
                  entendam que a mão do Senhor fez isso.”<cite>Isaías 41:20</cite>
                </blockquote>
                <Divider />
                <p data-reveal>{message}</p>
                <nav
                  data-reveal
                  className={s.shortcuts}
                  aria-label="Atalhos do convite"
                >
                  <Jump href="#data">
                    <CalendarDays />
                    Data
                  </Jump>
                  <Jump href="#local">
                    <MapPin />
                    Local
                  </Jump>
                  <Jump href="#presenca">
                    <MailCheck />
                    Presença
                  </Jump>
                  <Jump href="#presentes">
                    <Gift />
                    Presentes
                  </Jump>
                </nav>
                <Art part="left" />
              </section>
              <section className={s.occasion}>
                <Art part="top" />
                <div id="data" data-reveal>
                  <p className={s.caption}>{day}</p>
                  <h2>{long}</h2>
                  <p className={s.hour}>Às {time}</p>
                  <CalendarMonth at={e.starts_at} />
                </div>
                <div data-reveal>
                  <Countdown
                    at={e.starts_at}
                    ended="Chegou o nosso grande dia!"
                  />
                </div>
                <div id="local" data-reveal className={s.location}>
                  <Divider />
                  <h2>{e.venue}</h2>
                  <address>{e.address}</address>
                  <CopyAddress address={e.address} />
                  <iframe
                    className={s.map}
                    title={"Mapa de localização — " + e.venue}
                    src={
                      "https://maps.google.com/maps?hl=pt-BR&z=16&output=embed&q=" +
                      encodeURIComponent(e.venue + ", " + e.address)
                    }
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                  <div className={s.buttons}>
                    <a
                      href={
                        "https://www.google.com/maps/search/?api=1&query=" +
                        encodeURIComponent(e.venue + ", " + e.address)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin />
                      Como chegar
                    </a>
                    {!demo && (
                      <CalendarLink
                        at={e.starts_at}
                        venue={e.venue}
                        address={e.address}
                      />
                    )}
                  </div>
                </div>
                <Art part="right" />
              </section>
              <section
                id="presentes"
                className={s.gifts}
                aria-labelledby="gift-title"
              >
                <div data-reveal>
                  <Gift
                    className={s.giftIcon}
                    size={36}
                    strokeWidth={1.2}
                    aria-hidden
                  />
                  <p className={s.giftCaption}>
                    Com carinho, para o nosso novo lar
                  </p>
                  <h2 id="gift-title">Sugestões de presentes</h2>
                  <p>
                    Sua presença é o nosso maior presente. Se desejar nos
                    presentear, preparamos algumas sugestões com carinho.
                  </p>
                  {demo ? (
                    <Modal
                      title="Sugestões de presentes"
                      triggerClass={s.giftButton}
                      button={
                        <>
                          <Gift size={22} aria-hidden />
                          Ver sugestões de presentes
                          <ArrowUpRight size={19} aria-hidden />
                        </>
                      }
                    >
                      <p>
                        Este é um exemplo da seção de presentes. No seu convite,
                        o botão abre a lista que você escolher para o seu
                        evento.
                      </p>
                    </Modal>
                  ) : (
                    <a
                      className={s.giftButton}
                      href="https://noivos.casar.com/valeria-e-thiago-2027-01-16"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Gift size={22} aria-hidden />
                      Ver sugestões de presentes
                      <ArrowUpRight size={19} aria-hidden />
                    </a>
                  )}
                  <small>
                    {demo
                      ? "Demonstração da lista de presentes."
                      : "A lista abre em uma nova aba no Casar.com."}
                  </small>
                </div>
              </section>
              <section id="presenca" className={s.reply}>
                <Art part="base" />
                <div data-reveal>
                  <h2>Confirmação de presença</h2>
                  {demo ? demo.response : <Confirm e={e} preview={preview} />}
                </div>
              </section>
              <footer className={s.farewell}>
                <Art part="left" />
                <Art part="right" />
                <div data-reveal>
                  <Art part="seal" />
                  <p>Esperamos você para celebrar conosco!</p>
                  <strong>Valéria &amp; Thiago</strong>
                  <time dateTime={e.starts_at}>{stamp}</time>
                </div>
                <Art part="top" />
                <Art part="base" />
                <Jump className={s.back} href="#capa">
                  <ChevronUp />
                  Voltar ao início
                </Jump>
                <a
                  href="https://mtsarts.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Desenvolvido por MTS Arts
                </a>
              </footer>
            </div>
          </>
        )}
      </article>
    </main>
  );
}
