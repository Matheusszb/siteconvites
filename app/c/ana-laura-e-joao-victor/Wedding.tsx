import Image from "next/image";
import "@fontsource/great-vibes/latin-400.css";
import Countdown from "@/app/Countdown";
import catalog from "@/lib/catalog.json";
import {
  ceremonyDate,
  confirmation,
  folder,
  reception,
  slug,
  type WeddingDetails,
} from "./details";
import Experience from "./Experience";
import DemoResponse from "@/app/modelos/DemoResponse";
import s from "./wedding.module.css";

const artwork = {
  "floral-canto": [900, 600],
  "monograma-a-j": [480, 307],
  "divisoria-dourada": [640, 56],
  "nossa-senhora": [420, 781],
  "capela-em-aquarela": [680, 454],
  aliancas: [400, 215],
  calendario: [140, 139],
  cerimonia: [140, 144],
  confirmacao: [140, 105],
  localizacao: [140, 184],
  recepcao: [140, 168],
} as const;

function Art({
  name,
  className,
  eager = false,
}: {
  name: keyof typeof artwork;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={folder + name + ".webp"}
      width={artwork[name][0]}
      height={artwork[name][1]}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      alt=""
      className={className}
    />
  );
}

function MapLink({
  place,
}: {
  place: Pick<WeddingDetails, "venue" | "address">;
}) {
  const query = encodeURIComponent(place.venue + ", " + place.address);
  return (
    <a
      className={s.link}
      aria-label={"Ver localização de " + place.venue}
      target="_blank"
      rel="noopener noreferrer"
      href={"https://www.google.com/maps/search/?api=1&query=" + query}
    >
      <Art name="localizacao" />
      Ver localização
    </a>
  );
}

function Portrait({ name, alt }: { name: string; alt: string }) {
  return (
    <div data-photo="" className={s.photo}>
      <Image
        src={folder + name + ".webp"}
        fill
        unoptimized
        alt={alt}
        loading={name === "noivos" ? "eager" : "lazy"}
      />
    </div>
  );
}

export default function Wedding({
  details,
  skip = false,
  demo,
}: {
  details: WeddingDetails;
  skip?: boolean;
  demo?: {
    deadline: string;
    reception: Pick<WeddingDetails, "venue" | "address">;
  };
}) {
  const date = ceremonyDate(details.starts_at);
  const party = demo?.reception ?? reception;
  const film = (catalog as Record<string, string[]>)[slug]?.includes(
    "abertura.mp4",
  );
  return (
    <Experience
      skip={skip}
      date={date.numeric}
      video={film ? folder + "abertura.mp4" : undefined}
      folder={folder}
    >
      <section className={s.hero} aria-labelledby="noivos">
        <Art name="floral-canto" className={s.corner} eager />
        <div className={s.invitation}>
          <Art name="monograma-a-j" className={s.monogram} eager />
          <Art name="divisoria-dourada" className={s.divider} eager />
          <p>
            Com a bênção de Deus e sob a proteção de Nossa Senhora, convidamos
            você para celebrar conosco o sacramento do nosso matrimônio.
          </p>
          <h1 id="noivos">
            Ana Laura <span>&amp;</span>
            <br />
            João Victor
          </h1>
          <Art name="divisoria-dourada" className={s.divider} eager />
          <time dateTime={details.starts_at}>
            {date.long}
            <small>
              {date.weekday}, às {date.time}
            </small>
          </time>
        </div>
        <div className={s.arch}>
          <Portrait
            name="noivos"
            alt="Ana Laura e João Victor de mãos dadas dentro da igreja"
          />
          <Art name="floral-canto" className={s.roses} eager />
        </div>
      </section>
      <section className={s.wait} aria-label="Tempo até o casamento">
        <Portrait
          name="maos"
          alt="Detalhe das mãos dos noivos e da aliança de Ana Laura"
        />
        <div className={s.timer}>
          <div className={s.rings}>
            <Art name="aliancas" />
          </div>
          <Countdown
            at={details.starts_at}
            ended="Chegou o nosso grande dia!"
          />
          <Art name="divisoria-dourada" className={s.divider} />
        </div>
      </section>
      <div className={s.places}>
        <Art name="floral-canto" className={s.corner} />
        <Art name="nossa-senhora" className={s.mary} />
        <section>
          <h2>Cerimônia religiosa</h2>
          <Art name="divisoria-dourada" className={s.divider} />
          <div className={s.scene}>
            <Image
              src={folder + "igreja-interior-referencia.webp"}
              width={1517}
              height={1037}
              unoptimized
              alt="Aquarela do interior da igreja com o altar ao fundo"
            />
          </div>
          <h3>
            <Art name="cerimonia" />
            {details.venue}
          </h3>
          <p>{details.address}</p>
          <time dateTime={details.starts_at}>
            <Art name="calendario" />
            {date.long}, às {date.time}.
          </time>
          <MapLink place={details} />
        </section>
        <section>
          <h2>Vamos celebrar!</h2>
          <Art name="divisoria-dourada" className={s.divider} />
          <div className={s.toast}>
            <Art name="recepcao" />
            <p>
              Após a cerimônia religiosa, aguardamos você para compartilhar esse
              momento tão especial conosco.
            </p>
          </div>
          <h3>{party.venue}</h3>
          <p>{party.address}</p>
          <MapLink place={party} />
        </section>
      </div>
      <section className={s.response} aria-labelledby="presenca">
        <Portrait
          name="capela"
          alt="Ana Laura e João Victor em frente à capela ao pôr do sol"
        />
        <div className={s.answer}>
          <Art name="capela-em-aquarela" className={s.chapel} />
          <Art name="divisoria-dourada" className={s.divider} />
          <h2 id="presenca">
            Sua presença tornará nosso dia ainda mais especial!
          </h2>
          {demo ? (
            <DemoResponse
              compact
              deadline={demo.deadline}
              triggerClass={s.link}
              button={
                <>
                  <Art name="confirmacao" />
                  Confirmar presença
                </>
              }
            />
          ) : (
            <a href={confirmation} className={s.link} rel="noreferrer">
              <Art name="confirmacao" />
              Confirmar presença
            </a>
          )}
        </div>
      </section>
    </Experience>
  );
}
