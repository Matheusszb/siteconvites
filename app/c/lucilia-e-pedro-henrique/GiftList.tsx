"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Copy, X } from "lucide-react";
import { gifts, giftGroups } from "@/lib/lucilia-gifts";
import { asset, wedding } from "./details";
import s from "./wedding.module.css";

type Gift = (typeof gifts)[number];
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
function GiftPhoto({ gift }: { gift: Gift }) {
  return (
    <Image
      src={asset(`presentes/${gift.id}.webp`)}
      width={512}
      height={288}
      loading="lazy"
      unoptimized
      alt=""
    />
  );
}

export default function GiftList({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [opened, setOpened] = useState(false);
  const [active, setActive] = useState<Gift | null>(null);
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);
  const payment = useRef<HTMLDialogElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const manual = useRef<HTMLInputElement>(null);
  const copyAttempt = useRef(0);
  useEffect(() => {
    function openList(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('a[href="#presentes"]')) return;
      event.preventDefault();
      setOpened(true);
    }
    document.addEventListener("click", openList);
    return () => document.removeEventListener("click", openList);
  }, []);
  useEffect(() => {
    if (!opened) {
      dialog.current?.close();
      return;
    }
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened]);
  useEffect(() => {
    if (active) payment.current?.showModal();
  }, [active]);
  useEffect(() => {
    if (feedback === "manual") {
      manual.current?.focus();
      manual.current?.select();
    }
  }, [feedback]);
  async function copy() {
    const attempt = ++copyAttempt.current;
    try {
      await navigator.clipboard.writeText(wedding.pix);
      if (attempt === copyAttempt.current) setFeedback("copied");
    } catch {
      if (attempt === copyAttempt.current) setFeedback("manual");
    }
  }
  return (
    <dialog
      ref={dialog}
      className={s.giftDialog}
      aria-labelledby="gift-list-title"
      onClose={() => setOpened(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpened(false);
      }}
    >
      <div className={s.giftDialogHeader}>
        <h2 id="gift-list-title">Lista de presentes</h2>
        <button
          type="button"
          aria-label="Fechar lista de presentes"
          autoFocus
          onClick={() => setOpened(false)}
        >
          <X size={22} />
        </button>
      </div>
      <div className={s.giftDialogContent}>
        {giftGroups.map((group, index) => (
          <section
            key={group.name}
            aria-labelledby={`gift-category-${index}`}
            className={s.giftCategory}
          >
            <h3 id={`gift-category-${index}`}>{group.name}</h3>
            <div className={s.giftGrid}>
              {gifts
                .filter((gift) => gift.category === group.name)
                .map((gift) => (
                  <article
                    key={gift.id}
                    className={s.giftCard}
                    aria-labelledby={`${gift.id}-title`}
                    data-selected={selected === gift.id}
                  >
                    <GiftPhoto gift={gift} />
                    <h4 id={`${gift.id}-title`}>{gift.name}</h4>
                    <p className={s.giftValue}>{currency.format(gift.value)}</p>
                    <button
                      type="button"
                      className={s.primary}
                      aria-haspopup="dialog"
                      aria-label={`Presentear: ${gift.name}`}
                      onClick={() => setActive(gift)}
                    >
                      Presentear
                    </button>
                  </article>
                ))}
            </div>
          </section>
        ))}
        <p className={s.giftHelp}>
          Presentear é opcional. Você pode informar sua escolha na confirmação
          ou decidir depois.
        </p>
        <a
          className={s.outline}
          href="#presenca"
          onClick={() => {
            dialog.current?.close();
            setOpened(false);
          }}
        >
          Ir para confirmação de presença
        </a>
      </div>
      <dialog
        ref={payment}
        className={s.payment}
        aria-labelledby="payment-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) payment.current?.close();
        }}
        onClose={(event) => {
          event.stopPropagation();
          copyAttempt.current++;
          setFeedback(null);
          setActive(null);
        }}
      >
        {active && (
          <div className={s.paymentBody}>
            <button
              className={s.closePayment}
              type="button"
              aria-label="Voltar à lista"
              onClick={() => payment.current?.close()}
            >
              <X size={20} />
            </button>
            <GiftPhoto gift={active} />
            <h3 id="payment-title">{active.name}</h3>
            <p className={s.giftValue}>{currency.format(active.value)}</p>
            <p>Copie a chave Pix e informe o valor no app do seu banco.</p>
            <input
              aria-label="Chave Pix"
              ref={manual}
              readOnly
              value={wedding.pix}
              onFocus={(event) => event.currentTarget.select()}
            />
            <button type="button" className={s.primary} onClick={copy}>
              <Copy size={16} aria-hidden="true" />
              Copiar Pix
            </button>
            <div role="status" aria-atomic="true" className={s.giftFeedback}>
              {feedback === "manual" &&
                "Selecione a chave acima e copie manualmente."}
              {feedback === "copied" && "Pix copiado!"}
            </div>
            <label className={s.giftSelection}>
              <input
                type="radio"
                name="gift-list-choice"
                checked={selected === active.id}
                onChange={() => onSelect(active.id)}
              />
              Escolher este presente para a confirmação
            </label>
          </div>
        )}
      </dialog>
    </dialog>
  );
}
