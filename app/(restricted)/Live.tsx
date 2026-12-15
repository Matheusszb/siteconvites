"use client";
import { EventRow, site } from "@/lib/model";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Copy, ExternalLink, Bell } from "lucide-react";
export function PublishedLinks({ e }: { e: Pick<EventRow, "slug" | "title"> }) {
  const [status, set] = useState("");
  const path = "/c/" + e.slug,
    url = site + path;

  return (
    <div className="stack">
      <a target="_blank" rel="noreferrer" href={path}>
        {url}
      </a>
      <div className="actions">
        <a className="btn light" target="_blank" rel="noreferrer" href={path}>
          <ExternalLink />
          Abrir convite
        </a>
        <button
          className="btn light"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              set("Link copiado.");
            } catch {
              set("Selecione o endereço para copiar.");
            }
          }}
        >
          <Copy />
          Copiar link
        </button>
        <a
          className="btn light"
          href={
            "https://wa.me/?text=" + encodeURIComponent(e.title + " · " + url)
          }
        >
          Compartilhar no WhatsApp
        </a>
      </div>
      {status && <span role="status">{status}</span>}
    </div>
  );
}
export function Live({ latest }: { latest?: string }) {
  const router = useRouter(),
    [seen, set] = useState(latest);
  useEffect(() => {
    function tick() {
      if (!document.hidden) router.refresh();
    }
    const t = setInterval(tick, 20000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router]);
  return latest && seen !== latest ? (
    <div role="status">
      <button className="btn light" onClick={() => set(latest)}>
        <Bell />
        Nova confirmação recebida · Marcar como vista
      </button>
    </div>
  ) : null;
}
