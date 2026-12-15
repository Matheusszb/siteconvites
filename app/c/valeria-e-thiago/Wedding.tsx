import { ChevronDown, CalendarDays, MapPin } from "lucide-react";
import catalog from "@/lib/catalog.json";
import { date, local, zone, EventRow } from "@/lib/model";
import RSVP from "@/app/invitation/RSVP";
import Intro from "@/app/invitation/Intro";
import Countdown from "@/app/Countdown";
import "./wedding.css";
type Details = Pick<
  EventRow,
  | "id"
  | "slug"
  | "starts_at"
  | "deadline"
  | "venue"
  | "address"
  | "accepting"
  | "per_group"
>;
function media(file: string) {
  const path = "/convites/valeria-e-thiago/" + file;
  return (catalog as Record<string, string[]>)["valeria-e-thiago"]?.includes(
    file,
  )
    ? path
    : undefined;
}
export default function Wedding({
  e,
  preview,
}: {
  e: Details;
  preview: boolean;
}) {
  const start = new Date(e.starts_at),
    day = start.toLocaleDateString("pt-BR", {
      weekday: "long",
      timeZone: zone,
    });
  const formatted = date(e.starts_at).replaceAll("/", " . ");
  return (
    <main className="wedding">
      <Intro
        poster={media("capa.webp")}
        video={media("abertura.mp4")}
        music={media("musica.mp3")}
      />
      <section className="cover">
        <div className="mono" aria-label="V & T">
          <span>V</span>
          <i>&amp;</i>
          <span>T</span>
        </div>
        <h1>
          Valéria <em>&amp;</em> Thiago
        </h1>
        <div className="ornament" aria-hidden>
          ◆
        </div>
        <time dateTime={e.starts_at}>{formatted}</time>
        <a href="#celebracao" aria-label="Ver detalhes">
          <ChevronDown />
        </a>
      </section>
      <section id="celebracao" className="letter">
        <blockquote>
          “Para que o povo veja e saiba, e todos vejam e saibam, que a mão do
          SENHOR fez isso.”<cite>Isaías 41:20</cite>
        </blockquote>
        <div className="ornament">◆</div>
        <p>
          Com a bênção de Deus e a alegria de nossas famílias, convidamos você
          para celebrar conosco o nosso casamento.
        </p>
        <Countdown at={e.starts_at} />
        <div className="ornament">◆</div>
        <div className="where">
          <CalendarDays />
          <div>
            <h2>{formatted}</h2>
            <p>
              {day}, às {local(e.starts_at).slice(11).replace(":", "h")}
            </p>
          </div>
        </div>
        <div className="where">
          <MapPin />
          <div>
            <h2>{e.venue}</h2>
            <p>{e.address}</p>
          </div>
        </div>
        <a
          className="btn light"
          href={
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(e.venue + ", " + e.address)
          }
          target="_blank"
          rel="noreferrer"
        >
          Como chegar
        </a>
        <div className="ornament">◆</div>
        {preview && <small>Prévia privada · sem gravação</small>}
        {preview || (e.accepting && Date.parse(e.deadline) >= Date.now()) ? (
          <>
            <p>
              Por gentileza, confirme sua presença até {date(e.deadline)},
              acessando o link abaixo:
            </p>
            <RSVP
              id={e.id}
              slug={e.slug}
              limit={e.per_group}
              preview={preview}
            />
          </>
        ) : (
          <p>Confirmações encerradas.</p>
        )}
      </section>
    </main>
  );
}
