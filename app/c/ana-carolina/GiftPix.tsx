"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./invitation.module.css";

export default function GiftPix({ pix }: { pix: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 3500);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (state === "manual") {
      field.current?.focus();
      field.current?.select();
    }
  }, [state]);

  return (
    <div className={s.pixGift}>
      <div>
        <span>Chave Pix para presentes</span>
        <strong>{pix}</strong>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pix);
            setState("copied");
          } catch {
            setState("manual");
          }
        }}
      >
        {state === "copied" ? (
          <Check size={17} aria-hidden />
        ) : (
          <Copy size={17} aria-hidden />
        )}
        <span aria-live="polite">
          {state === "copied" ? "Chave copiada!" : "Copiar chave Pix"}
        </span>
      </button>
      {state === "manual" && (
        <label className={s.pixManual}>
          Selecione e copie a chave Pix
          <input ref={field} readOnly value={pix} />
        </label>
      )}
    </div>
  );
}
