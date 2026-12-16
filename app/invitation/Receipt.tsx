import Image from "next/image";
import { useEffect, useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { zone } from "@/lib/model";
import { celebrate, celebrationStyle } from "./celebration";
import type { Confirmation } from "./submit";
import s from "./rsvp.module.css";

export default function Receipt({
  result,
  seal,
  close,
}: {
  result: Confirmation;
  seal?: string;
  close: () => void;
}) {
  const { names, code, url, kind, hosts, starts_at } = result;
  const title = useRef<HTMLHeadingElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const style = celebrationStyle(kind);
  const day = new Date(starts_at).toLocaleDateString("pt-BR", {
    dateStyle: "long",
    timeZone: zone,
  });
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    return () => stop.current?.();
  }, []);

  return (
    <>
      <div className={s.card} data-receipt data-theme={style}>
        <button
          type="button"
          className={"close " + s.close}
          aria-label="Fechar"
          onClick={close}
        >
          <X size={20} />
        </button>
        <div className={s.medallion} aria-hidden>
          <svg viewBox="0 0 80 80" fill="none">
            <circle
              cx="40"
              cy="40"
              r="38"
              stroke="currentColor"
              strokeWidth=".8"
            />
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="currentColor"
              strokeWidth=".7"
              strokeDasharray="1 3"
            />
            <path
              className={s.tick}
              d="M21 41 Q27 42 35 53 Q47 34 62 24"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              onAnimationEnd={() => {
                if (layer.current && title.current && !stop.current)
                  stop.current = celebrate(layer.current, title.current, style);
              }}
            />
          </svg>
        </div>
        <h3 ref={title} tabIndex={-1} className={s.title}>
          Presença confirmada!
        </h3>
        <p className={s.thanks}>
          Obrigado, <strong>{names[0]}</strong>! Estamos muito felizes em ter
          você conosco nesse momento tão especial.
        </p>
        <div className={s.event}>
          <div className={s.ornament} aria-hidden>
            {seal ? (
              <Image unoptimized src={seal} width={45} height={60} alt="" />
            ) : (
              <i />
            )}
          </div>
          <strong>{hosts}</strong>
          <time dateTime={starts_at}>{day}</time>
        </div>
        <details className={s.details}>
          <summary>
            {names.length === 1
              ? "1 pessoa confirmada"
              : names.length + " pessoas confirmadas"}
            <ChevronDown aria-hidden size={16} />
          </summary>
          <ol>
            {names.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ol>
          <span>Código de confirmação</span>
          <code>{code}</code>
        </details>
        <div className={s.actions}>
          {url && (
            <>
              <a href={url} target="_blank" rel="noreferrer">
                Enviar confirmação pelo WhatsApp
              </a>
              <p>
                Para enviar a mensagem, toque em Enviar no WhatsApp. Sua
                presença já está registrada.
              </p>
            </>
          )}
          <button className="btn" type="button" onClick={close}>
            Voltar ao convite
          </button>
        </div>
      </div>
      <div ref={layer} aria-hidden data-theme={style} className={s.particles} />
    </>
  );
}
