import Link from "next/link";
import { Gift, Users } from "lucide-react";
import { panelPath } from "@/app/c/felipe-e-mirella/catalog";
import { slug } from "@/app/c/felipe-e-mirella/details";
import s from "./panel.module.css";

export default function Tabs({
  event,
  manage = false,
}: {
  event: { id: string; slug: string };
  manage?: boolean;
}) {
  if (event.slug !== slug) return null;
  return (
    <div className={s.tabs} role="navigation" aria-label="Felipe e Mirella">
      <Link
        href={"/painel/eventos/" + event.id + "/convidados"}
        aria-current={!manage ? "page" : undefined}
      >
        <Users />
        Convidados
      </Link>
      <Link
        href={panelPath(event.id)}
        aria-current={manage ? "page" : undefined}
      >
        <Gift />
        Gerenciar presentes
      </Link>
    </div>
  );
}
