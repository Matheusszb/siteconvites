import { access, rows } from "@/lib/db";
import { date, labels, expired } from "@/lib/model";
import { pages } from "@/lib/registry";
import Link from "next/link";
import Edit from "./Edit";
import { Links } from "../../Links";
export const metadata = { title: "Convites" };
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ novo?: string }>;
}) {
  await access(true);
  if ((await searchParams).novo)
    return (
      <>
        <header>
          <h1>Novo convite</h1>
          <Link href="/admin/convites">Voltar</Link>
        </header>
        <Edit />
      </>
    );
  const events = await rows("events");
  return (
    <>
      <header>
        <h1>Convites</h1>
        <Link className="btn" href="?novo=1">
          + Novo convite
        </Link>
      </header>
      <section className="box">
        {!events.length && <p className="empty">Nenhum convite cadastrado.</p>}
        {events.map((e) => (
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
            </div>
            <Link className="btn light" href={"/admin/convites/" + e.id}>
              Gerenciar
            </Link>
          </article>
        ))}
      </section>
    </>
  );
}
