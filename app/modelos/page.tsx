import Image from "next/image";
import { ArrowUpRight, ArrowLeft, Play } from "lucide-react";
import Brand from "../Brand";
import { models } from "./data";
import Share from "./Share";
import s from "./models.module.css";

export const metadata = {
  title: "Modelos criados",
  description:
    "Conheça os convites digitais da MTS Arts e abra cada modelo para experimentar a apresentação, a contagem regressiva e a confirmação de presença.",
  alternates: { canonical: "/modelos" },
  robots: { index: true, follow: true },
  openGraph: { images: ["/atelie.webp"], locale: "pt_BR" },
};

export default async function Gallery() {
  const items = await models();
  return (
    <main className={s.gallery}>
      <header>
        <Brand />
        <a href="/">
          <ArrowLeft size={17} /> Início
        </a>
      </header>
      <section aria-labelledby="models">
        <div className={s.heading}>
          <h1 id="models">
            Modelos <em>criados</em>
          </h1>
          <Share />
        </div>
        <p className={s.note}>
          Abra um convite para experimentar. Alguns modelos usam datas e locais
          ilustrativos. Nenhuma presença é registrada.
        </p>
        {!items.length && (
          <p className={s.empty}>Em breve, novos convites por aqui.</p>
        )}
        <div className={s.list}>
          {items.map((m, index) => (
            <article key={m.path}>
              <a
                className={s.visual}
                href={m.path}
                aria-label={"Abrir modelo de " + m.hosts}
              >
                <Image
                  unoptimized
                  src={
                    m.beach
                      ? "/modelos/brindes/monograma-ec.webp"
                      : m.cover || "/atelie.webp"
                  }
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  alt=""
                />
                {m.video && (
                  <span>
                    <Play size={19} fill="currentColor" />
                  </span>
                )}
              </a>
              <div className={s.copy}>
                <p className={s.kind}>{m.kind}</p>
                <h2>{m.hosts}</h2>
                <a href={m.path} className={s.open}>
                  Ver modelo <ArrowUpRight size={19} />
                </a>
                <Share
                  path={m.path}
                  revision={m.shareRevision}
                  title={"Modelo de convite • " + m.hosts}
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
