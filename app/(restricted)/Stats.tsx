import {
  Users,
  Mail,
  CalendarDays,
  CalendarCheck,
  CheckCircle,
  PauseCircle,
  ClipboardList,
} from "lucide-react";
import { date, mask, EventRow, Submission } from "@/lib/model";
export function totals(rs: Submission[]) {
  return {
    "Formulários recebidos": rs.length,
    "Pessoas confirmadas": rs.reduce(
      (sum, r) => sum + (r.status === "confirmed" ? r.quantity : 0),
      0,
    ),
  };
}
export function Stats({ values }: { values: Record<string, number> }) {
  const icons = [
    Users,
    Mail,
    CheckCircle,
    PauseCircle,
    CalendarDays,
    ClipboardList,
    CalendarCheck,
  ];
  return (
    <div className="stats">
      {Object.entries(values).map(([label, n], i) => {
        const Icon = icons[i % icons.length];
        return (
          <div className="box" key={label}>
            <span>
              <Icon />
              {label}
            </span>
            <strong>{n}</strong>
          </div>
        );
      })}
    </div>
  );
}
export function Recent({
  list,
  events,
  companions,
}: {
  list: Submission[];
  events?: EventRow[];
  companions?: Map<string, string[]>;
}) {
  return (
    <section className="box">
      <h2>Confirmações recentes</h2>
      {!list.length && <p className="empty">Ainda não há confirmações.</p>}
      {list
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 6)
        .map((r) => (
          <div key={r.id} className="row">
            <div>
              <h3>{r.contact}</h3>
              {companions && (
                <>
                  <p>{mask(r.phone)}</p>
                  {!!companions.get(r.id)?.length && (
                    <p>Acompanhantes · {companions.get(r.id)?.join(", ")}</p>
                  )}
                </>
              )}
              <p>
                {events?.find((e) => e.id === r.event_id)?.title}{" "}
                {date(r.created_at, true)}
              </p>
            </div>
            <span>
              {r.status === "cancelled"
                ? r.attendance === false
                  ? "Não comparecerá"
                  : "Cancelada"
                : r.quantity + " pessoa(s)"}
            </span>
          </div>
        ))}
    </section>
  );
}
