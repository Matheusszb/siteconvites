"use client";
import { useEffect, useState } from "react";
import { CalendarPlus, ChevronDown, Copy, Check, Heart } from "lucide-react";
import { accepting, date, zone } from "@/lib/model";
import RSVP from "@/app/invitation/RSVP";
import { calendar } from "./calendar";
import s from "./wedding.module.css";
import { Details, folder, slug } from "./details";

export function Jump({
  href,
  children,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  return (
    <a
      {...props}
      href={href}
      onClick={(ev) => {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        ev.preventDefault();
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
          block: "start",
        });
      }}
    >
      {children}
    </a>
  );
}

export function CalendarMonth({ at }: { at: string }) {
  const [expanded, toggle] = useState(false);
  const [day, month, year] = date(at).split("/").map(Number);
  const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const label = new Date(at).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: zone,
  });
  return (
    <>
      <button
        type="button"
        className={s.link}
        aria-expanded={expanded}
        aria-controls="mes"
        onClick={() => toggle(!expanded)}
      >
        {expanded ? "Fechar calendário" : "Ver calendário"} <ChevronDown />
      </button>
      <div id="mes" className={s.month} aria-hidden={!expanded}>
        <div>
          <div
            className={s.dates}
            role="img"
            aria-label={label + ", casamento no dia " + day}
          >
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((w) => (
              <b key={w}>{w}</b>
            ))}
            {Array.from({ length }, (_, i) => (
              <span
                key={i}
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              >
                {i + 1 === day && <Heart aria-hidden />}
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function CopyAddress({ address }: { address: string }) {
  const [status, update] = useState("");
  useEffect(() => {
    if (!status) return;
    const timeout = setTimeout(() => update(""), 3500);
    return () => clearTimeout(timeout);
  }, [status]);
  return (
    <button
      className={s.link}
      type="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(address);
          update("Endereço copiado");
        } catch {
          const el = document.querySelector("#local address");
          if (el) window.getSelection()?.selectAllChildren(el);
          update("Selecione e copie o endereço");
        }
      }}
    >
      {status === "Endereço copiado" ? <Check /> : <Copy />}
      {status || "Copiar endereço"}
    </button>
  );
}

export function CalendarLink({
  at,
  venue,
  address,
}: {
  at: string;
  venue: string;
  address: string;
}) {
  function save() {
    const file = new Blob([calendar(at, venue, address)], {
      type: "text/calendar;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = slug + ".ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return (
    <button type="button" onClick={save}>
      <CalendarPlus />
      Salvar na agenda
    </button>
  );
}
export function Revelations() {
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-wait");
            io.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -3% 0px" },
    );
    const parts = document.querySelectorAll("[data-reveal]");
    parts.forEach((node) => {
      if (node.getBoundingClientRect().top > window.innerHeight) {
        node.setAttribute("data-wait", "");
        io.observe(node);
      }
    });
    return () => {
      io.disconnect();
      parts.forEach((node) => node.removeAttribute("data-wait"));
    };
  }, []);
  return null;
}
export function Confirm({ e, preview }: { e: Details; preview: boolean }) {
  const [closed, set] = useState(!e.accepting);
  useEffect(() => {
    if (preview) return;
    function check() {
      set(!accepting(e));
    }
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [e, preview]);
  return (
    <>
      {closed && !preview ? (
        <p>O período de confirmação de presença foi encerrado.</p>
      ) : (
        <p>
          Por gentileza, confirme sua presença até {date(e.deadline)}, acessando
          o link abaixo:
        </p>
      )}
      <RSVP
        closed={closed && !preview}
        id={e.id}
        slug={e.slug}
        limit={e.per_group}
        preview={preview}
        wedding={{ seal: folder + "monograma.webp" }}
      />
      {preview && <small>Prévia para revisão · sem gravação</small>}
    </>
  );
}
