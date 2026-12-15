import WeddingEntry from "./WeddingEntry";
import { slug } from "@/app/c/valeria-e-thiago/details";
import { clients, rows } from "@/lib/db";
import Link from "next/link";
import { date } from "@/lib/model";
import { published } from "@/lib/registry";
import { Stats, Recent, totals } from "../Stats";
import { Live } from "../Live";
export const metadata = { title: "Visão geral" };
export default async function Admin() {
  const people = await clients();
  const [events, rs] = await Promise.all([
    rows("events"),
    rows("rsvp_submissions"),
  ]);
  const upcoming = events
    .filter(
      (e) =>
        e.status === "active" &&
        published(e) &&
        Date.parse(e.starts_at) > Date.now(),
    )
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  return (
    <>
      <header>
        <div>
          <p>MTS Arts Convites</p>
          <h1>Visão geral</h1>
        </div>
        <Link className="btn" href="/admin/convites?novo=1">
          + Novo convite
        </Link>
      </header>
      <Live />
      <Stats
        values={{
          Clientes: people.length,
          Convites: events.length,
          Ativos: events.filter(published).length,
          Desativados: events.filter((e) => e.status === "disabled").length,
          "Eventos próximos": upcoming.length,
          ...totals(rs),
        }}
      />
      <WeddingEntry event={events.find((e) => e.slug === slug)} />
      <div className="fields">
        <section className="box">
          <h2>Próximos eventos</h2>
          {!upcoming.length && (
            <p className="empty">Nenhum evento ativo agendado.</p>
          )}
          {upcoming.slice(0, 6).map((e) => (
            <Link className="row" href={"/admin/convites/" + e.id} key={e.id}>
              {e.title}
              <span>{date(e.starts_at, true)}</span>
            </Link>
          ))}
        </section>
        <Recent list={rs} events={events} />
      </div>
    </>
  );
}
