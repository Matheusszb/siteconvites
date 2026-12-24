import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { commercialWhatsApp, phone, site, zone } from "@/lib/model";
import {
  beachSample,
  romanticSample,
  goldSample,
  sampleInfo,
  type Model,
} from "@/lib/portfolio";
import Countdown from "@/app/Countdown";
import Intro from "@/app/invitation/Intro";
import Wedding from "@/app/c/valeria-e-thiago/Wedding";
import Birthday from "@/app/c/eremilson-e-carlos/Birthday";
import RomanticWedding from "@/app/c/ana-laura-e-joao-victor/Wedding";
import GoldBirthday from "@/app/c/aniversariomoises/Birthday";
import MelindaBirthday from "@/app/c/melinda/Birthday";
import MelindaContent, { ConfirmationLabel } from "@/app/c/melinda/Content";
import melindaStyles from "@/app/c/melinda/melinda.module.css";
import RoyalInvitation from "@/app/c/yasmin/Invitation";
import BurgundyInvitation from "@/app/c/gleidson-e-irene/Invitation";
import { previewData as burgundyData } from "@/app/c/gleidson-e-irene/details";
import IvoryInvitation from "@/app/c/lucilia-e-pedro-henrique/Invitation";
import {
  previewData as ivoryData,
  wedding as ivoryWedding,
} from "@/app/c/lucilia-e-pedro-henrique/details";
import {
  event as royalEvent,
  presentation as royalPresentation,
} from "@/app/c/yasmin/details";
import { media as royalMedia } from "@/app/c/yasmin/media";
import EnchantedExperience from "@/app/c/ana-carolina/Experience";
import EnchantedContent from "@/app/c/ana-carolina/Content";
import { presentation as enchantedPresentation } from "@/app/c/ana-carolina/details";
import {
  music as enchantedMusic,
  opening as enchantedOpening,
} from "@/app/c/ana-carolina/media";
import "@fontsource/great-vibes/latin-400.css";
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
  const description = item.beach
    ? "Convite de aniversário à beira-mar com três brindes interativos. Nomes, retratos, data e local de exemplo."
    : item.design === "melinda"
      ? "O convite original dos 4 anos da Melinda, com vídeo, laços e um salão rosa. Demonstração sem registro de presença."
      : item.design === "enchanted" ||
          item.design === "royal" ||
          item.design === "burgundy" ||
          item.design === "ivory"
        ? "Convite original, com suas artes, informações e abertura. Demonstração sem registro de presença."
        : "Demonstração de convite digital da MTS Arts. As datas e o local são ilustrativos.";
  return {
    title,
    description,
    alternates: { canonical: item.path },
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: item.path,
      images:
        item.design === "ivory"
          ? [
              {
                url: ivoryWedding.share.image,
                width: 1200,
                height: 630,
                alt: ivoryWedding.couple,
              },
            ]
          : [item.cover || "/atelie.webp"],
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
    <div
      className={
        item.design === "enchanted" ||
        item.design === "romantic" ||
        item.design === "gold" ||
        item.design === "melinda" ||
        item.design === "burgundy" ||
        item.design === "ivory" ||
        item.design === "royal"
          ? s.immersive
          : undefined
      }
    >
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
      {item.design === "enchanted" ? (
        <EnchantedExperience
          music={enchantedMusic()}
          opening={enchantedOpening()}
        >
          <EnchantedContent info={enchantedPresentation()} preview />
        </EnchantedExperience>
      ) : item.design === "ivory" ? (
        <IvoryInvitation preview data={ivoryData} />
      ) : item.design === "burgundy" ? (
        <BurgundyInvitation preview data={burgundyData} />
      ) : item.design === "royal" ? (
        <RoyalInvitation
          preview
          limit={royalEvent.groupLimit}
          info={royalPresentation()}
          media={{ ...royalMedia(), video: item.video ?? null }}
        />
      ) : item.design === "melinda" ? (
        <MelindaBirthday source={item.video ?? null}>
          <MelindaContent
            response={
              <DemoResponse
                compact
                deadline={info.deadline}
                triggerClass={melindaStyles.confirm}
                button={<ConfirmationLabel />}
              />
            }
          />
        </MelindaBirthday>
      ) : item.design === "romantic" ? (
        <RomanticWedding
          details={info}
          demo={{
            deadline: info.deadline,
            reception: romanticSample().reception,
          }}
        />
      ) : item.design === "gold" ? (
        <GoldBirthday
          preview
          limit={5}
          info={goldSample()}
          demo={{
            contact,
            response: <DemoResponse compact deadline={info.deadline} />,
          }}
        />
      ) : item.beach ? (
        <Birthday preview e={beachSample()} />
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
        <p>
          {item.design === "enchanted" ||
          item.design === "melinda" ||
          item.design === "royal" ||
          item.design === "ivory" ||
          item.design === "burgundy"
            ? "Arte e dados do convite original."
            : item.beach
              ? "Nomes, retratos, datas e local de exemplo."
              : "Datas e locais ilustrativos."}{" "}
          Este modelo não recebe confirmações.
        </p>
        <Share
          path={item.path}
          revision={item.shareRevision}
          title={"Modelo de convite • " + item.hosts}
        />
      </footer>
    </div>
  );
}
