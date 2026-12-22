import Countdown from "@/app/Countdown";
import type { ReactNode } from "react";
import {
  art,
  confirmationUrl,
  MAPS_URL,
  PORTRAIT_SRC,
  STARTS_AT,
  WHATSAPP_RESPONSAVEL,
} from "./details";
import s from "./melinda.module.css";

function WhatsApp() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M27.2 4.7A15.4 15.4 0 0 0 3 23.2L.8 31.1l8.1-2.1a15.4 15.4 0 0 0 7.3 1.9h.1A15.4 15.4 0 0 0 27.2 4.7ZM16.3 28.3a12.7 12.7 0 0 1-6.5-1.8l-.5-.3-4.8 1.3 1.3-4.7-.3-.5a12.8 12.8 0 1 1 10.8 6Zm7-9.6c-.4-.2-2.3-1.1-2.6-1.3-.4-.1-.6-.2-.9.2-.2.4-1 1.3-1.2 1.5-.2.3-.4.3-.8.1a10.5 10.5 0 0 1-5.2-4.5c-.4-.6.4-.5 1.1-1.9.1-.3.1-.5 0-.7l-1.2-2.8c-.3-.7-.6-.6-.8-.6H11c-.3 0-.7.1-1 .5s-1.3 1.3-1.3 3.1 1.4 3.5 1.6 3.8c.2.2 2.7 4.1 6.5 5.7.9.4 1.6.6 2.2.8.9.3 1.7.3 2.3.1.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5Z" />
    </svg>
  );
}

function MapPin() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M26 13c0 7.5-10 16-10 16S6 20.5 6 13a10 10 0 1 1 20 0Z" />
      <circle cx="16" cy="13" r="3.8" />
    </svg>
  );
}

export function ConfirmationLabel() {
  return (
    <>
      <WhatsApp />
      <span>Confirmar presença</span>
    </>
  );
}

export default function Content({ response }: { response?: ReactNode }) {
  const href = response ? null : confirmationUrl(WHATSAPP_RESPONSAVEL);
  const label = <ConfirmationLabel />;
  return (
    <div className={s.copy}>
      <section className={s.hero} aria-label="Melinda, a estrela da festa">
        <div className={s.decorations} aria-hidden="true">
          <img
            className={s.balloons}
            src={art("baloes")}
            width="540"
            height="810"
            alt=""
            draggable="false"
          />
          <i className={s.sparkle} />
          <i className={s.sparkle} />
          <i className={s.sparkle} />
        </div>
        <div className={s.introduction}>
          <img
            className={s.bow}
            src={art("laco")}
            width="600"
            height="375"
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <p className={s.greeting}>Você é meu convidado especial!</p>
          <h1 tabIndex={-1} id="melinda-name">
            Melinda
          </h1>
          <p className={s.age}>4 anos</p>
        </div>
        <figure className={s.portrait}>
          <img
            src={PORTRAIT_SRC}
            width="960"
            height="1440"
            alt="Melinda sorrindo, com seu vestido rosa da Barbie e laços no cabelo"
            fetchPriority="high"
            draggable="false"
          />
        </figure>
        <p className={s.heroMessage}>
          Um dia de magia, sorrisos e muita diversão.
        </p>
        <a className={s.scrollHint} href="#detalhes-melinda">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="m5 9 7 7 7-7" />
          </svg>
          Veja os detalhes da festa
        </a>
      </section>
      <section
        className={s.details}
        id="detalhes-melinda"
        aria-labelledby="melinda-details-title"
      >
        <h2 id="melinda-details-title">O grande dia está chegando</h2>
        <div className={s.countdown}>
          <Countdown
            at={STARTS_AT}
            ended="Chegou o grande dia! Vamos celebrar a Melinda!"
          />
        </div>
        <div className={s.divider} aria-hidden="true">
          <span>♡</span>
        </div>
        <time className={s.date} dateTime={STARTS_AT}>
          11 de janeiro de 2027 • 19h
        </time>
        <p className={s.venue}>Dream Magic</p>
        <p className={s.address}>Rua 456, 201</p>
        <a
          className={s.mapLink}
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver localização do Dream Magic no Google Maps"
        >
          <span className={s.mapPin}>
            <MapPin />
          </span>
          <span className={s.mapLabel}>Ver localização</span>
        </a>
        <p className={s.closing}>Espero você na minha festinha!</p>
        {response ??
          (href ? (
            <a
              className={s.confirm}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
            </a>
          ) : (
            <>
              <button
                className={s.confirm}
                type="button"
                aria-disabled="true"
                aria-describedby="melinda-confirmation-pending"
              >
                {label}
              </button>
              <p id="melinda-confirmation-pending" className={s.pending}>
                Confirmação disponível em breve.
              </p>
            </>
          ))}
        <div className={s.endingDecorations} aria-hidden="true">
          <img
            className={s.flowers}
            src={art("flores")}
            width="680"
            height="621"
            alt=""
            draggable="false"
          />
          <img
            className={s.car}
            src={art("carro")}
            width="720"
            height="480"
            alt=""
            draggable="false"
          />
        </div>
      </section>
    </div>
  );
}
