import "@fontsource/libre-baskerville/latin-400.css";
import { ChevronDown, Navigation } from "lucide-react";
import Countdown from "@/app/Countdown";
import RSVP from "@/app/invitation/RSVP";
import type { EventRow } from "@/lib/model";
import { event, media, presentation } from "./details";
import Opening from "./Opening";
import s from "./nina.module.css";

type Props = {
  row: Pick<EventRow, "id" | "venue" | "address" | "per_group">;
  preview: boolean;
  closed?: boolean;
};

function Name({ firstOnly = false }: { firstOnly?: boolean }) {
  return (
    <img
      className={firstOnly ? s.firstName : s.fullName}
      src={media + "/nome.webp"}
      width={1636}
      height={961}
      alt={firstOnly ? "Nina" : event.hosts}
    />
  );
}

export default function Invitation({ row, preview, closed }: Props) {
  const info = presentation(row);
  return (
    <Opening>
      <section className={s.hero}>
        <img
          className={s.scene}
          src={media + "/capela.webp"}
          fetchPriority="high"
          alt="Capela de cúpula azul à beira do mar Egeu"
        />
        <div className={s.sky}>
          <p>Uma noite pra guardar na memória</p>
          <div className={s.name}>
            <span aria-hidden>XV</span>
            <h1><Name /></h1>
          </div>
          <p className={s.age}>{event.kind.toUpperCase()}</p>
          <time dateTime={info.start}>27 | FEV | 27</time>
        </div>
        <a
          className={s.down}
          href="#mensagem"
          aria-label="Ler a mensagem da Nina"
        >
          <ChevronDown />
        </a>
      </section>

      <section id="mensagem" className={s.paper} aria-label="Mensagem da Nina">
        <img
          className={s.branch}
          src={media + "/ramo.webp"}
          loading="lazy"
          alt=""
        />
        <p>
          Prepare-se para uma noite inesquecível, cheia de música, dança,
          alegria e momentos especiais. Quero você comigo para celebrar um dos
          capítulos mais importantes da minha vida!
        </p>
        <p className={s.sign}>
          Com carinho,<Name firstOnly />
        </p>
      </section>

      <section className={s.timer}>
        <img src={media + "/ramo.webp"} loading="lazy" alt="" />
        <h2>Faltam</h2>
        <Countdown at={info.start} ended="Chegou a hora de celebrar!" />
      </section>

      <section className={s.details}>
        <img
          src={media + "/portal.webp"}
          loading="lazy"
          alt="Portal azul emoldurado por buganvílias"
        />
        <dl>
          <dt>Local</dt>
          <dd>{info.venue}</dd>
          <dt>Data</dt>
          <dd>{info.date}</dd>
          <dt>Horário</dt>
          <dd>{info.time}</dd>
        </dl>
        <iframe
          className={s.map}
          title={`Mapa de ${info.venue}`}
          src={info.mapEmbed}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <a href={info.map} target="_blank" rel="noopener noreferrer">
          <Navigation size={17} aria-hidden />
          Como chegar
        </a>
      </section>

      <section className={s.party}>
        <img
          src={media + "/entardecer.webp"}
          className={s.scene}
          alt="Terraço de Santorini ao entardecer"
          loading="lazy"
        />
        <h2>Sua presença vai tornar essa noite ainda mais especial!</h2>
        {closed ? (
          <p>Confirmações encerradas.</p>
        ) : (
          <RSVP
            id={row.id}
            slug={event.slug}
            limit={row.per_group}
            preview={preview}
            autoOpenWhatsApp={false}
          />
        )}
      </section>

      <footer className={s.farewell}>
        <img className={s.scene} src={media + "/mar.webp"} loading="lazy" alt="" />
        <p>
          Espero você para dançarmos, celebrarmos e criarmos memórias
          inesquecíveis!
        </p>
        <p className={s.sign}>
          Com carinho,<Name />
        </p>
        <a href="/" aria-label="MTS Arts Convites">
          MTS Arts <small>CONVITES</small>
        </a>
      </footer>
    </Opening>
  );
}
