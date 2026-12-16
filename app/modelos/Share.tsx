"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { site } from "@/lib/model";
import s from "./models.module.css";

export default function Share({
  path = "/modelos",
  title = "Modelos de convites da MTS Arts",
  admin = false,
}: {
  path?: string;
  title?: string;
  admin?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const url = site + path;
  const all = path === "/modelos";
  return (
    <div className={s.share}>
      {admin && (
        <a href={path} target="_blank" rel="noreferrer">
          {all ? "Abrir catálogo" : "Ver modelo"}
        </a>
      )}
      <button
        type="button"
        aria-live="polite"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setState("copied");
            setTimeout(() => setState("idle"), 3000);
          } catch {
            setState("manual");
          }
        }}
      >
        {state === "copied" ? <Check /> : <Copy />}
        {state === "copied"
          ? "Link copiado"
          : all
            ? "Copiar link do catálogo"
            : "Copiar link do modelo"}
      </button>
      <a
        href={"https://wa.me/?text=" + encodeURIComponent(title + " · " + url)}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle />
        {admin
          ? all
            ? "Enviar catálogo pelo WhatsApp"
            : "Enviar modelo pelo WhatsApp"
          : "Enviar pelo WhatsApp"}
      </a>
      {state === "manual" && (
        <input
          readOnly
          aria-label="Link para copiar"
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}
