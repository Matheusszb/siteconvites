import Image from "next/image";
import Link from "next/link";
import { date, expired, labels, type EventRow } from "@/lib/model";
import { folder, proof, slug } from "@/app/c/valeria-e-thiago/details";
import { reviewOnly } from "@/lib/registry";
import { ExternalLink } from "lucide-react";
import s from "./WeddingEntry.module.css";
import { Form } from "@/app/forms";
import { connectWedding } from "./wedding";

export default function WeddingEntry({ event }: { event?: EventRow }) {
  const url = event ? "/c/" + slug + "?preview=1" : "/previa/" + slug;
  const status = event
    ? event.status === "active" && reviewOnly(slug)
      ? "Prévia privada"
      : event.status === "active" && expired(event)
        ? "Expirado"
        : labels[event.status]
    : "Prévia privada";
  return (
    <section className={s.entry} aria-label="Convite de Valéria e Thiago">
      <Image
        src={folder + "compartilhamento.jpg"}
        width={1200}
        height={630}
        unoptimized
        alt=""
      />
      <div>
        <p>
          {status} · {date((event || proof).starts_at, true)}
        </p>
        <h2>{event?.title || "Valéria & Thiago"}</h2>
        {!event && (
          <p className={s.note}>
            Salve o rascunho para vincular os noivos ao painel.
          </p>
        )}
        <div className="actions">
          <a className="btn" target="_blank" rel="noreferrer" href={url}>
            Ver convite <ExternalLink />
          </a>
          {event ? (
            <>
              <Link className="btn light" href={"/admin/convites/" + event.id}>
                Gerenciar
              </Link>
              <Link className={s.detail} href={"/painel/eventos/" + event.id}>
                Confirmações
              </Link>
            </>
          ) : (
            <Link className="btn light" href={"/admin/convites?novo=" + slug}>
              Preparar rascunho
            </Link>
          )}
        </div>
        {!reviewOnly(slug) && (
          <Form
            action={connectWedding}
            label="Ativar e vincular Valéria e Thiago"
            finishOnSuccess
          />
        )}
      </div>
    </section>
  );
}
