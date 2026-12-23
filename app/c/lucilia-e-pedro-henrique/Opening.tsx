"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { asset, wedding } from "./details";
import s from "./wedding.module.css";
export default function Opening({
  onOpen,
  onStart,
}: {
  onOpen: () => void;
  onStart: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opening, setOpening] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(
      () => {
        dialog.current?.close();
        onOpen();
      },
      reduced ? 160 : 3300,
    );
    return () => clearTimeout(timer);
  }, [opening, onOpen, reduced]);
  return (
    <dialog
      ref={dialog}
      className={`${s.opening} ${opening ? s.openingActive : ""}`}
      aria-label={`Convite de casamento de ${wedding.couple}`}
      onCancel={(e) => {
        e.preventDefault();
        onOpen();
      }}
    >
      <div className={s.openingContent}>
        <p className={s.openingNames}>
          Lucília <span>&</span>
          <br />
          Pedro Henrique
        </p>
        <div className={s.envelopeStage}>
          <div className={s.envelopeBack} />
          <div className={s.invitationCard}>
            <Image
              src={asset("cartao.webp")}
              alt="Cartão do casamento de Lucília e Pedro Henrique, 17 de abril de 2027"
              fill
              sizes="500px"
            />
          </div>
          <div className={s.envelopePocket}>
            <Image
              className={s.envelopeBloom}
              src={asset("flores.webp")}
              alt=""
              width={1284}
              height={1198}
              sizes="180px"
            />
          </div>
          <div className={s.envelopeFlap} />
          <Image
            className={s.envelopeOriginal}
            src={asset("envelope.webp")}
            alt="Envelope azul-marinho com flores e lacre dourado LP"
            fill
            sizes="(max-width: 600px) 94vw, 570px"
            preload
          />
          <button
            type="button"
            className={s.seal}
            aria-label="Toque no lacre para abrir o convite"
            disabled={opening}
            onClick={() => {
              onStart();
              setOpening(true);
            }}
          >
            <span>LP</span>
          </button>
        </div>
        <p className={s.openingDate}>{wedding.shortDate}</p>
        <span className={s.goldLine} />
        <p className={s.openingHint} aria-live="polite">
          {opening
            ? "Um novo capítulo começa…"
            : "Toque no lacre para abrir o convite"}
        </p>
        {opening && (
          <button type="button" className={s.skip} onClick={onOpen}>
            Pular animação
          </button>
        )}
      </div>
    </dialog>
  );
}
