import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { event as moises, media } from "@/convites/aniversariomoises/config";
import { date, expired, labels, type EventRow } from "@/lib/model";
import { published } from "@/lib/registry";
import { Links } from "../Links";
import s from "./WeddingEntry.module.css";

export default function MoisesEntry({ event }: { event?: EventRow }) {
  const status = !event
    ? "Cadastro pendente"
    : event.status === "active" && expired(event)
      ? "Expirado"
      : labels[event.status];
  return (
    <section className={s.entry} aria-label="Convite de Moisés Alves">
      <Image
        src={media("compartilhamento.jpg")}
        width={1200}
        height={630}
        unoptimized
        alt=""
      />
      <div>
        <p>
          {status} · {event ? date(event.starts_at, true) : moises.dateLabel}
        </p>
        <h2>{event?.title || `${moises.name} · ${moises.age} anos`}</h2>
        <p className={s.note}>
          {event
            ? "Abertura interativa e música disponíveis."
            : "Convite pronto para visualizar. Complete horário, endereço e prazo para cadastrar o evento e vincular os responsáveis."}
        </p>
        <div className="actions">
          <a
            className="btn"
            target="_blank"
            rel="noreferrer"
            href={
              event ? `/c/${moises.slug}?preview=1` : `/previa/${moises.slug}`
            }
          >
            Ver convite <ExternalLink aria-hidden />
          </a>
          <Link
            className="btn light"
            href={
              event
                ? `/admin/convites/${event.id}`
                : `/admin/convites?novo=${moises.slug}`
            }
          >
            {event ? "Gerenciar" : "Preparar cadastro"}
          </Link>
          {event && (
            <Link className={s.detail} href={`/painel/eventos/${event.id}`}>
              Confirmações
            </Link>
          )}
        </div>
        {event && published(event) && (
          <div className={s.membership}>
            <Links e={event} />
          </div>
        )}
      </div>
    </section>
  );
}
