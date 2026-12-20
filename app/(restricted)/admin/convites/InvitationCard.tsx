import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Mail } from "lucide-react";
import { date, expired, labels, type EventRow } from "@/lib/model";
import { pages, published, reviewOnly } from "@/lib/registry";
import type { InvitationDesign } from "@/lib/admin-invitations";
import {
  confirmation,
  slug as externalWedding,
} from "@/app/c/ana-laura-e-joao-victor/details";
import { PublishedLinks } from "../../Live";
import s from "./invitations.module.css";

export default function InvitationCard({
  design,
  event,
  owners,
}: {
  design: InvitationDesign;
  event?: EventRow;
  owners: string[];
}) {
  const title = event?.title || design.title;
  const hasPage = pages.includes(design.slug);
  const publicReady = !!event && published(event);
  const status = !event
    ? "Cadastro pendente"
    : event.status === "active" && expired(event)
      ? "Expirado"
      : reviewOnly(design.slug) && event.status === "active"
        ? "Prévia privada"
        : labels[event.status];
  const when = event
    ? date(event.starts_at, true)
    : design.startsAt
      ? date(design.startsAt, true)
      : design.dateLabel;
  const preview = event
    ? `/c/${design.slug}?preview=1`
    : `/previa/${design.slug}`;
  const external = design.slug === externalWedding;
  return (
    <article
      className={s.card}
      aria-label={`Convite de ${title}`}
      data-invitation={design.slug}
    >
      <div className={s.cover}>
        {design.cover ? (
          <Image
            src={design.cover}
            width={1200}
            height={630}
            unoptimized
            alt={`Prévia do convite de ${title}`}
          />
        ) : (
          <div className={s.placeholder}>
            <Mail size={32} aria-hidden />
            <span>Prévia em preparação</span>
          </div>
        )}
      </div>
      <div className={s.body}>
        <p className={s.meta}>
          <span data-state={publicReady ? "active" : "draft"}>{status}</span>
          {when && (
            <>
              <i aria-hidden />
              {when}
            </>
          )}
        </p>
        <h2>{title}</h2>
        <p className={s.owners}>
          {owners.length
            ? `Responsáveis: ${owners.join(", ")}`
            : "Sem responsáveis vinculados"}
          {external && <span>Presenças pelo Casar.com.</span>}
        </p>
        <div className={s.actions}>
          {hasPage ? (
            <a className="btn" href={preview} target="_blank" rel="noreferrer">
              Ver prévia <ExternalLink size={16} aria-hidden />
            </a>
          ) : (
            <button className="btn" disabled>
              Ver prévia
            </button>
          )}
          <Link
            className="btn light"
            href={
              event
                ? `/admin/convites/${event.id}`
                : `/admin/convites?novo=${design.slug}`
            }
          >
            {event ? "Gerenciar" : "Preparar cadastro"}
          </Link>
          {event ? (
            <a
              className={s.responses}
              href={external ? confirmation : `/painel/eventos/${event.id}`}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
            >
              Confirmações {external && <ExternalLink size={13} aria-hidden />}
            </a>
          ) : (
            <button className={s.responses} disabled>
              Confirmações
            </button>
          )}
        </div>
        <div className={s.sharing}>
          <span className={s.shareLabel}>Link para convidados</span>
          <PublishedLinks
            e={{ slug: design.slug, title }}
            compact
            available={publicReady}
          />
        </div>
      </div>
    </article>
  );
}
