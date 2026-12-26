import {
  CalendarDays,
  Clock3,
  MapPin,
  Navigation,
  ChevronDown,
} from "lucide-react";
import Countdown from "@/app/Countdown";
import RSVP from "@/app/invitation/RSVP";
import type { EventRow } from "@/lib/model";
import { event, media, presentation } from "./details";
import Opening from "./Opening";
import s from "./nina.module.css";

type Props = {
  row: Pick<EventRow, "id" | "starts_at" | "venue" | "address" | "per_group">;
  preview: boolean;
  closed?: boolean;
};

export default function Invitation({ row, preview, closed }: Props) {
  const info = presentation(row);
  return (
    <Opening>
      <section className={s.hero}>
        <img
          className={s.scene}
          src={media + "/terraco.webp"}
          alt="Terraço com vista para o mar Egeu"
        />
        <div className={s.sky}>
          <p>
            Uma noite digna de uma <em>Dancing Queen!</em>
          </p>
          <h1>{event.hosts}</h1>
          <p className={s.age}>{event.kind}</p>
          <time dateTime={info.start}>{info.date}</time>
        </div>
        <div className={s.petals} aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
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
          className={s.scene}
          src={media + "/papel.webp"}
          loading="lazy"
          alt=""
        />
        <p>
          Prepare-se para uma noite inesquecível, cheia de música, dança,
          alegria e momentos especiais. Quero você comigo para celebrar um dos
          capítulos mais importantes da minha vida!
        </p>
        <p className={s.sign}>
          Com carinho,<span>Nina</span>
        </p>
      </section>

      <section className={s.timer}>
        <img
          src={media + "/globos.webp"}
          width="650"
          height="491"
          loading="lazy"
          alt=""
        />
        <h2>Faltam</h2>
        <Countdown at={info.start} ended="Chegou a hora de celebrar!" />
      </section>

      <section className={s.details}>
        <img
          src={media + "/portas.webp"}
          loading="lazy"
          alt="Portas azuis entre buganvílias em Santorini"
        />
        <div>
          <h2>A festa</h2>
          <dl>
            <dt>
              <MapPin aria-hidden /> Local
            </dt>
            <dd>
              {info.venue}
              {info.address && <small>{info.address}</small>}
            </dd>
            <dt>
              <CalendarDays aria-hidden /> Data
            </dt>
            <dd>{info.date}</dd>
            <dt>
              <Clock3 aria-hidden /> Horário
            </dt>
            <dd>{info.time}</dd>
          </dl>
          <a href={info.map} target="_blank" rel="noopener noreferrer">
            <Navigation size={17} aria-hidden />
            Como chegar
          </a>
        </div>
      </section>

      <section className={s.party}>
        <img
          src={media + "/festa.webp"}
          className={s.scene}
          alt="Bolo de aniversário no terraço ao pôr do sol"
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
        <img src={media + "/flores.webp"} loading="lazy" alt="" />
        <p>
          Espero você para dançarmos, celebrarmos e criarmos memórias
          inesquecíveis!
        </p>
        <p className={s.sign}>
          Com carinho,<span>{event.hosts}</span>
        </p>
        <a href="/" aria-label="MTS Arts Convites">
          MTS Arts <small>CONVITES</small>
        </a>
      </footer>
    </Opening>
  );
}
