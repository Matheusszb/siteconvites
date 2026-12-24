"use client";
import { useEffect, useRef, useState } from "react";
import { Copy, X } from "lucide-react";
import { gifts, giftGroups, giftMoney } from "@/lib/lucilia-gifts";
import { wedding } from "./details";
import s from "./wedding.module.css";

export default function GiftList({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [opened, setOpened] = useState(false);
  const [feedback, setFeedback] = useState<{
    id: string;
    manual: boolean;
  } | null>(null);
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
    if (feedback?.manual) {
      manual.current?.focus();
      manual.current?.select();
    }
  }, [feedback]);
  async function copy(id: string) {
    const attempt = ++copyAttempt.current;
    try {
      await navigator.clipboard.writeText(wedding.pix);
      if (attempt === copyAttempt.current) setFeedback({ id, manual: false });
    } catch {
      if (attempt === copyAttempt.current) setFeedback({ id, manual: true });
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
        <p className={s.giftInstruction}>
          Escolha um presente, copie o Pix, cole no app do seu banco e digite o
          valor.
        </p>
        <p className={s.giftHelp}>
          Presentear é opcional. Você pode informar sua escolha na confirmação
          ou decidir depois.
        </p>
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
                    <h4 id={`${gift.id}-title`}>{gift.name}</h4>
                    <p className={s.giftValue}>{giftMoney(gift.value)}</p>
                    <label className={s.giftSelection}>
                      <input
                        type="radio"
                        name="gift-list-choice"
                        checked={selected === gift.id}
                        onChange={() => onSelect(gift.id)}
                      />
                      Escolher este presente
                    </label>
                    <button
                      type="button"
                      className={s.primary}
                      onClick={() => void copy(gift.id)}
                    >
                      <Copy size={16} aria-hidden="true" />
                      Copiar Pix
                    </button>
                    <div
                      role="status"
                      aria-atomic="true"
                      className={s.giftFeedback}
                    >
                      {feedback?.id === gift.id &&
                        (feedback.manual ? (
                          <>
                            <p>
                              Não foi possível copiar. Selecione o Pix abaixo e
                              copie manualmente. No banco, digite{" "}
                              {giftMoney(gift.value)}.
                            </p>
                            <label>
                              Pix para copiar manualmente
                              <input
                                ref={manual}
                                readOnly
                                value={wedding.pix}
                                onFocus={(event) =>
                                  event.currentTarget.select()
                                }
                              />
                            </label>
                          </>
                        ) : (
                          <p>
                            Pix copiado! No banco, digite{" "}
                            {giftMoney(gift.value)}.
                          </p>
                        ))}
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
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
    </dialog>
  );
}
