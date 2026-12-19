import WeddingEntry from "../WeddingEntry";
import MoisesEntry from "../MoisesEntry";
import { event as moises } from "@/convites/aniversariomoises/config";
import { slug, proof } from "@/app/c/valeria-e-thiago/details";
import {
  couple,
  folder,
  proof as ceremony,
  slug as anaJoao,
} from "@/app/c/ana-laura-e-joao-victor/details";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import s from "../WeddingEntry.module.css";
import { redirect } from "next/navigation";
import { access, rows } from "@/lib/db";
import { date, labels, expired } from "@/lib/model";
import { pages, published } from "@/lib/registry";
import Link from "next/link";
import Edit from "./Edit";
import { Links } from "../../Links";
import Share from "@/app/modelos/Share";
import { modelHosts, modelPath } from "@/lib/portfolio";
export const metadata = { title: "Convites" };
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ novo?: string }>;
}) {
  await access(true);
  const { novo } = await searchParams;
  if (novo) {
    if (novo === slug || novo === anaJoao || novo === moises.slug) {
      const existing = (await rows("events")).find((e) => e.slug === novo);
      if (existing) redirect("/admin/convites/" + existing.id);
    }
    return (
      <>
        <header>
          <h1>Novo convite</h1>
          <Link href="/admin/convites">Voltar</Link>
        </header>
        <Edit
          defaults={
            novo === moises.slug
              ? {
                  title: `${moises.name} · ${moises.age} anos`,
                  hosts: moises.name,
                  kind: "Aniversário",
                  slug: moises.slug,
                  venue: moises.venue,
                  address: moises.address,
                  whatsapp: moises.whatsapp,
                  per_group: moises.groupLimit,
                }
              : novo === anaJoao
                ? {
                    ...ceremony,
                    slug: anaJoao,
                    title: couple,
                    kind: "Casamento",
                    hosts: couple,
                    // Required by the event schema, unused by Casar.com.
                    deadline: ceremony.starts_at,
                    per_group: 20,
                  }
                : novo === slug
                  ? {
                      ...proof,
                      title: "Valéria & Thiago",
                      kind: "Casamento",
                      hosts: "Valéria & Thiago",
                    }
                  : undefined
          }
        />
      </>
    );
  }
  const events = await rows("events");
  const wedding = events.find((e) => e.slug === slug);
  const external = events.find((e) => e.slug === anaJoao);
  const birthday = events.find((e) => e.slug === moises.slug);
  const other = events.filter(
    (e) => e.slug !== slug && e.slug !== anaJoao && e.slug !== moises.slug,
  );
  return (
    <>
      <header>
        <h1>Convites</h1>
        <Link className="btn" href="?novo=1">
          + Novo convite
        </Link>
      </header>
      <section className="box">
        <h2>Modelos criados</h2>
        <p>
          Compartilhe o catálogo com quem quer conhecer seus convites. Os
          modelos permanecem publicados mesmo após a exclusão do evento. A
          remoção é feita pelo Codex no VS Code.
        </p>
        <Share admin />
      </section>
      <MoisesEntry event={birthday} />
      <section className={s.entry} aria-label={"Convite de " + couple}>
        <Image
          src={folder + "compartilhamento.jpg"}
          width={1200}
          height={630}
          unoptimized
          alt=""
        />
        <div>
          <p>
            {!external
              ? "Prévia privada"
              : external.status === "active" && expired(external)
                ? "Expirado"
                : labels[external.status]}
            {" · "}
            {date((external ?? ceremony).starts_at, true)}
          </p>
          <h2>{external?.title || couple}</h2>
          <p className={s.note}>Confirmações de presença pelo Casar.com.</p>
          <div className="actions">
            <a
              className="btn"
              target="_blank"
              rel="noreferrer"
              href={
                external ? "/c/" + anaJoao + "?preview=1" : "/previa/" + anaJoao
              }
            >
              Ver convite <ExternalLink />
            </a>
            <Link
              className="btn light"
              href={
                external
                  ? "/admin/convites/" + external.id
                  : "/admin/convites?novo=" + anaJoao
              }
            >
              {external ? "Gerenciar" : "Preparar rascunho"}
            </Link>
          </div>
          {external && (
            <div className={s.membership}>
              {published(external) && <Links e={external} />}
              <Share
                admin
                path={modelPath(external.id)}
                title={"Modelo de convite • " + external.hosts}
              />
            </div>
          )}
        </div>
      </section>
      <WeddingEntry event={wedding} />
      {wedding && (
        <section className="box">
          {published(wedding) && <Links e={wedding} />}
          <Share
            admin
            path={modelPath(wedding.id)}
            title={"Modelo de convite • " + wedding.hosts}
          />
        </section>
      )}
      {other.length > 0 && (
        <section className="box">
          {other.map((e) => (
            <article className="row" key={e.id}>
              <div>
                <h2>
                  <Link href={"/admin/convites/" + e.id}>{e.title}</Link>
                </h2>
                <p>
                  {date(e.starts_at, true)} ·{" "}
                  {e.status === "active" && expired(e)
                    ? "Expirado"
                    : labels[e.status]}{" "}
                  · {pages.includes(e.slug) ? "Com página" : "Sem página"}
                </p>
                <Links e={e} />
                <Share
                  admin
                  path={modelPath(e.id)}
                  title={"Modelo de convite • " + modelHosts(e)}
                />
              </div>
              <Link className="btn light" href={"/admin/convites/" + e.id}>
                Gerenciar
              </Link>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
