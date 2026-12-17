import WeddingEntry from "../WeddingEntry";
import { slug, proof } from "@/app/c/valeria-e-thiago/details";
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
    const wedding = novo === slug;
    if (wedding) {
      const existing = (await rows("events")).find((e) => e.slug === slug);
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
            wedding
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
  const other = events.filter((e) => e.slug !== slug);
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
