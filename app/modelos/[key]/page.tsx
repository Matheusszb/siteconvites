import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { commercialWhatsApp, phone, site, zone } from "@/lib/model";
import { sampleInfo, type Model } from "@/lib/portfolio";
import Countdown from "@/app/Countdown";
import Intro from "@/app/invitation/Intro";
import Wedding from "@/app/c/valeria-e-thiago/Wedding";
import Birthday from "@/app/c/eremilson-e-carlos/Birthday";
import { model } from "../data";
import DemoResponse from "../DemoResponse";
import Share from "../Share";
import s from "../models.module.css";

type Props = { params: Promise<{ key: string }> };
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: Props) {
  const item = await model((await params).key);
  const title = item.hosts + " • Modelo de convite";
  const description =
    "Demonstração de convite digital da MTS Arts. As datas e o local são ilustrativos.";
  return {
    title,
    description,
    alternates: { canonical: item.path },
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: item.path,
      images: [item.cover || "/atelie.webp"],
      locale: "pt_BR",
    },
  };
}

// A newly registered event already has a public sample before custom art is ready.
function Stationery({
  item,
  info,
}: {
  item: Model;
  info: ReturnType<typeof sampleInfo>;
}) {
  const when = new Date(info.starts_at);
  return (
    <main className={s.stationery}>
      <Intro poster={item.cover || "/atelie.webp"} video={item.video} demo />
      <div data-cover>
        <p className={s.kind}>{item.kind}</p>
        <h1>{item.hosts}</h1>
        <p>Esperamos você para celebrar conosco!</p>
        <time dateTime={info.starts_at}>
          {when.toLocaleDateString("pt-BR", {
            dateStyle: "long",
            timeZone: zone,
          })}{" "}
          ·{" "}
          {when.toLocaleTimeString("pt-BR", {
            timeStyle: "short",
            timeZone: zone,
          })}
        </time>
        <Countdown at={info.starts_at} />
        <h2>{info.venue}</h2>
        <address>{info.address}</address>
        <h2>Confirmação de presença</h2>
        <DemoResponse deadline={info.deadline} />
      </div>
    </main>
  );
}

export default async function Sample({ params }: Props) {
  const item = await model((await params).key);
  const info = sampleInfo();
  const contact =
    "https://wa.me/55" +
    commercialWhatsApp +
    "?text=" +
    encodeURIComponent(
      "Olá, MTS Arts! Gostei deste modelo e quero personalizá-lo para o meu evento. " +
        site +
        item.path,
    );
  return (
    <>
      <header className={s.toolbar}>
        <a href="/modelos">
          <ArrowLeft size={16} /> Modelos
        </a>
        <span>Demonstração</span>
        {phone.safeParse(commercialWhatsApp).success && (
          <a href={contact} target="_blank" rel="noreferrer">
            Quero este modelo <ArrowUpRight size={16} />
          </a>
        )}
      </header>
      {item.beach ? (
        <Birthday
          preview
          e={{
            ...info,
            id: "",
            venue: "Casa de praia",
            address: "Praia do Forte, Mata de São João, BA",
            per_group: 5,
            accepting: false,
          }}
          demo={<DemoResponse deadline={info.deadline} />}
        />
      ) : item.olive && item.video ? (
        <Wedding
          preview
          e={{
            ...info,
            id: "",
            slug: "modelo",
            per_group: 5,
            accepting: false,
          }}
          demo={{
            opening: item.video,
            response: <DemoResponse deadline={info.deadline} />,
          }}
        />
      ) : (
        <Stationery item={item} info={info} />
      )}
      <footer className={s.end}>
        <p>Datas e locais ilustrativos. Este modelo não recebe confirmações.</p>
        <Share path={item.path} title={"Modelo de convite • " + item.hosts} />
      </footer>
    </>
  );
}
