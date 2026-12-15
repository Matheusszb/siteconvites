"use client";
import { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { accepting, date } from "@/lib/model";
import RSVP from "@/app/invitation/RSVP";
import { calendar } from "./calendar";
import { Details, folder, slug } from "./details";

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
