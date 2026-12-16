"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Modal } from "../forms";
import { date } from "@/lib/model";
import s from "./models.module.css";
import rsvp from "../invitation/rsvp.module.css";

function SampleGroup() {
  const [count, setCount] = useState(1);
  return (
    <div className={s.example}>
      <p>Quantas pessoas irão comparecer, incluindo você?</p>
      <div className="step">
        <button
          type="button"
          aria-label="Diminuir"
          disabled={count === 1}
          onClick={() => setCount(count - 1)}
        >
          <Minus />
        </button>
        <output>{count}</output>
        <button
          type="button"
          aria-label="Aumentar"
          disabled={count === 5}
          onClick={() => setCount(count + 1)}
        >
          <Plus />
        </button>
      </div>
      <ol>
        {[
          "Ana Martins",
          "Pedro Martins",
          "Lucas Martins",
          "Clara Martins",
          "Miguel Martins",
        ]
          .slice(0, count)
          .map((name) => (
            <li key={name}>{name}</li>
          ))}
      </ol>
      <p>
        Estes nomes são exemplos. No convite do seu evento, cada convidado
        preenche os dados e você acompanha as confirmações no painel.
      </p>
      <button
        type="button"
        className="btn"
        onClick={(e) => e.currentTarget.closest("dialog")?.close()}
      >
        Voltar ao modelo
      </button>
    </div>
  );
}

export default function DemoResponse({ deadline }: { deadline: string }) {
  return (
    <>
      <p>Confirme sua presença até {date(deadline)}.</p>
      <Modal
        title="Exemplo de confirmação"
        triggerClass={rsvp.trigger}
        button={
          <span className={"btn " + rsvp.face}>
            <span className={rsvp.sheen} aria-hidden />
            Confirmar Presença
          </span>
        }
      >
        <SampleGroup />
      </Modal>
      <small>Demonstração sem registro de presença.</small>
    </>
  );
}
