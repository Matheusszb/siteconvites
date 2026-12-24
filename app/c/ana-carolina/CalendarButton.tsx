"use client";
import { CalendarPlus } from "lucide-react";
import { calendar } from "./calendar";
import type { DetailsView } from "./details";
import s from "./invitation.module.css";
export default function CalendarButton({ info }: { info: DetailsView }) {
  function save() {
    const url = URL.createObjectURL(
      new Blob([calendar(info)], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "ana-carolina-15-anos.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <button type="button" className={s.button} onClick={save}>
      <CalendarPlus size={18} aria-hidden />
      Salvar na agenda
    </button>
  );
}
