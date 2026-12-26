import {
  ArrowDown,
  ArrowUpRight,
  Footprints,
  Gem,
  MapPin,
  Plus,
  Shirt,
  SprayCan,
  Droplets,
} from "lucide-react";
import Countdown from "@/app/Countdown";
import RSVP from "@/app/invitation/RSVP";
import { art, event, gifts, type DetailsView } from "./details";
import { Art, Ornament } from "./Art";
import CalendarButton from "./CalendarButton";
import GiftPix from "./GiftPix";
import s from "./invitation.module.css";

const icons = {
  clothes: Shirt,
  shoes: Footprints,
  perfume: SprayCan,
  cream: Droplets,
  jewelry: Gem,
};
export default function Content({
  info,
  whatsapp,
  preview = false,
}: {
  info: DetailsView;
  whatsapp?: string;
  preview?: boolean;
}) {
  const confirmation = whatsapp
    ? `https://wa.me/${whatsapp}?text=` +
      encodeURIComponent("Olá! Confirmo minha presença nos 15 anos da Ana Carolina.")
    : undefined;
  return (
    <>
      <a className={s.skip} href="#presenca-ana">
        Ir para confirmar presença
      </a>
      <header className={s.header}>
        <a
          href="#inicio-ana"
          className={s.monogram}
          aria-label="Ana Carolina, início"
        >
          AC
        </a>
        <nav aria-label="Navegação do convite">
          <a href="#celebracao-ana">A celebração</a>
          <a href="#presentes-ana">Presentes</a>
          <a href={confirmation ?? "#presenca-ana"}>
            Sua presença <ArrowUpRight size={14} aria-hidden />
          </a>
        </nav>
      </header>
      <main>
        <section id="inicio-ana" className={s.hero} aria-labelledby="ana-title">
          <Art name="flores" className={s.heroFlowers} eager />
          <div className={s.heroCopy}>
            <Art name="coroa" className={s.heroCrown} eager />
            <h1 id="ana-title" tabIndex={-1}>
              Ana Carolina
            </h1>
            <p className={s.age}>
              <span />
              15 anos
              <span />
            </p>
            <p className={s.motto}>
              Uma noite de encanto,
              <br className={s.mobileBreak} /> sonhos e magia.
            </p>
            <Ornament />
            <p className={s.heroDate}>
              {info.dateLabel} <span>·</span> {info.time}
            </p>
            <a href={confirmation ?? "#presenca-ana"} className={s.button}>
              Confirmar presença <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
          <div className={s.portrait}>
            <picture>
              <source
                media="(max-width: 600px)"
                srcSet={art("princesa-mobile")}
              />
              <img
                src={art("princesa")}
                width="941"
                height="1672"
                alt="Princesa com vestido rosa bordado em dourado e coroa, na escadaria de um castelo"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
            <Art name="flores" className={s.portraitFlowers} eager />
          </div>
          <a
            href="#historia-ana"
            className={s.scrollHint}
            aria-label="Ler um novo capítulo"
          >
            <ArrowDown size={17} aria-hidden />
          </a>
        </section>

        <section
          id="historia-ana"
          className={`${s.story} ${s.container}`}
          aria-labelledby="story-title"
          data-reveal
        >
          <div className={s.roseScene}>
            <Art name="rosa" className={s.rose} />
            <div className={s.roseHalo} aria-hidden />
          </div>
          <div className={s.storyCopy}>
            <h2 id="story-title">
              Um novo capítulo
              <br />
              da minha história
            </h2>
            <Ornament />
            <p>
              Existem noites que são especiais... e existem noites que parecem
              ter saído de um conto de fadas.
            </p>
            <p>
              Sob o brilho das estrelas e o encanto de uma noite dourada, um
              sonho está prestes a se tornar realidade.
            </p>
            <p>
              Uma princesa, um baile inesquecível e uma celebração que promete
              entrar para a história.
            </p>
          </div>
        </section>

        <section className={s.countdown} aria-labelledby="countdown-title">
          <div className={s.countdownInner} data-reveal>
            <h2 id="countdown-title">Cada instante nos aproxima</h2>
            <p>Falta pouco para vivermos uma noite inesquecível.</p>
            <Ornament />
            <Countdown
              at={info.starts_at}
              ended="Chegou o grande dia! Vamos celebrar!"
            />
          </div>
        </section>

        <section
          id="celebracao-ana"
          className={`${s.celebration} ${s.container}`}
          aria-labelledby="celebration-title"
          data-reveal
        >
          <div className={s.ballroom}>
            <Art name="salao" />
          </div>
          <div className={s.eventCard}>
            <Art name="flores" className={s.eventFlowers} />
            <h2 id="celebration-title">A celebração</h2>
            <Ornament />
            <time dateTime={info.starts_at}>{info.dateLabel}</time>
            <p className={s.weekday}>
              {info.weekday} <span>·</span> {info.time}
            </p>
            <div className={s.eventAddress}>
              <p>{info.venue}</p>
              <p>{info.address}</p>
            </div>
            <CalendarButton info={info} />
          </div>
        </section>

        <section
          className={`${s.location} ${s.container}`}
          aria-labelledby="location-title"
          data-reveal
        >
          <div>
            <MapPin
              className={s.sectionIcon}
              size={28}
              strokeWidth={1.2}
              aria-hidden
            />
            <h2 id="location-title">
              O caminho para
              <br />o nosso encontro
            </h2>
            <Ornament />
            <address>
              {info.venue}
              <br />
              {info.address}
            </address>
            <a
              href={info.mapsUrl}
              className={s.outlineButton}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={17} aria-hidden />
              Como chegar
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          <div className={s.mapFrame}>
            <iframe
              title="Mapa do local da festa de Ana Carolina"
              src={info.mapsEmbedUrl}
              width="650"
              height="370"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <p>
              Av. de Santa Cruz, 5656 <span>·</span> Bangu, Rio de Janeiro
            </p>
          </div>
        </section>

        <section
          id="presentes-ana"
          className={`${s.gifts} ${s.container}`}
          aria-labelledby="gifts-title"
          data-reveal
        >
          <div className={s.giftCopy}>
            <h2 id="gifts-title">
              O maior presente
              <br />é ter você aqui
            </h2>
            <Ornament />
            <p>
              Sua presença é o meu maior presente, mas, caso deseje me
              presentear, aqui estão algumas sugestões com carinho.
            </p>
            <Art name="coroa" className={s.giftCrown} />
          </div>
          <div className={s.giftList}>
            <GiftPix pix="16872374764" />
            {gifts.map((category, index) => {
              const Icon = icons[category.icon];
              return (
                <details
                  key={category.name}
                  open={index === 0}
                  className={s.giftCategory}
                >
                  <summary>
                    <Icon size={23} strokeWidth={1.25} aria-hidden />
                    <span>{category.name}</span>
                    <Plus className={s.expandIcon} size={18} aria-hidden />
                  </summary>
                  <div className={s.giftContents}>
                    {"note" in category && <p>{category.note}</p>}
                    <ul>
                      {category.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        <section
          id="presenca-ana"
          className={s.response}
          aria-labelledby="response-title"
        >
          <Art name="flores" className={s.responseFlowers} />
          <div className={s.responseInner} data-reveal>
            <Art name="coroa" className={s.responseCrown} />
            <h2 id="response-title">Você faz parte deste sonho</h2>
            <p>Espero você para tornar essa noite ainda mais inesquecível.</p>
            <div className={s.responseButton}>
              {confirmation ? (
                <a className={s.button} href={confirmation}>
                  Confirmar pelo WhatsApp <ArrowUpRight size={17} aria-hidden />
                </a>
              ) : (
                <RSVP id="" slug={event.slug} limit={event.groupLimit} preview />
              )}
            </div>
            <Ornament />
            {preview && (
              <p className={s.previewNote}>
                Prévia para revisão. Nenhuma confirmação é enviada.
              </p>
            )}
          </div>
        </section>

        <section className={s.finale} aria-labelledby="finale-title">
          <picture data-parallax>
            <source media="(max-width: 600px)" srcSet={art("castelo-noite")} />
            <img
              src={art("castelo")}
              width="1672"
              height="941"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className={s.finaleShade} aria-hidden />
          <div className={s.finaleCopy} data-reveal>
            <h2 id="finale-title">
              Minha história será ainda
              <br />
              mais especial com você nela.
            </h2>
            <Ornament />
            <p>Espero por você!</p>
            <span>Com carinho,</span>
            <p className={s.signature}>Ana Carolina</p>
          </div>
        </section>
      </main>
      <footer className={s.footer}>
        <p>
          Ana Carolina <span>·</span> 15 anos
        </p>
        <Ornament />
        <a href="/" aria-label="MTS Arts Convites">
          MTS Arts <small>CONVITES</small>
        </a>
      </footer>
    </>
  );
}
