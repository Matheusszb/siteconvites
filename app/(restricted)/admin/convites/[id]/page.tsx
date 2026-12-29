import { access, eventById } from "@/lib/db";
import Edit from "../Edit";
import Link from "next/link";
import { Links } from "../../../Links";
import { slug as externalWedding } from "@/app/c/ana-laura-e-joao-victor/details";
export const metadata = { title: "Configurar convite" };
export default async function Details({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await access(true);
  const { event } = await eventById((await params).id);
  return (
    <>
      <header>
        <h1>{event.title}</h1>
        {event.slug === externalWedding ? (
          <p>Confirmações pelo Casar.com</p>
        ) : (
          <Link className="btn" href={"/painel/eventos/" + event.id}>
            Ver confirmações
          </Link>
        )}
      </header>
      <Links e={event} preview />
      {event.slug === "jamyle" && (
        <Link className="btn" href="/c/jamyle/admin">
          Galeria, presentes, Pix e música
        </Link>
      )}
      {event.slug === "valeria-e-thiago" && (
        <div className="actions">
          <a
            href={"/c/" + event.slug + "?preview=1&modo=capa"}
            target="_blank"
            rel="noreferrer"
          >
            Ver capa
          </a>
          <a
            href={"/c/" + event.slug + "?preview=1&modo=quadro"}
            target="_blank"
            rel="noreferrer"
          >
            Quadro final 9:16
          </a>
        </div>
      )}
      <Edit key={event.updated_at} e={event} />
    </>
  );
}
