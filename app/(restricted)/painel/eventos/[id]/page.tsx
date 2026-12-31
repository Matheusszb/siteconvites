import WeddingTabs from "./presentes/Tabs";
import { eventById, rows } from "@/lib/db";
import { date } from "@/lib/model";
import { available } from "@/lib/registry";
import { Recent, totals, Stats } from "../../../Stats";
import { Links } from "../../../Links";
import { Live } from "../../../Live";
import Countdown from "@/app/Countdown";
import Link from "next/link";
export const metadata = { title: "Detalhes do evento" };
export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { event: e, admin, db } = await eventById((await params).id);
  const rs = await rows("rsvp_submissions", e.id);
  const recent = rs
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6);
  const companions = new Map<string, string[]>();
  if (recent.length) {
    const { data: groups, error } = await db
      .from("rsvp_submissions")
      .select("id,guests(name,position)")
      .eq("event_id", e.id)
      .in(
        "id",
        recent.map((r) => r.id),
      );
    if (error) throw error;
    for (const r of groups)
      companions.set(
        r.id,
        r.guests
          .filter((g) => g.position > 1)
          .sort((a, b) => a.position - b.position)
          .map((g) => g.name),
      );
  }
  const { data } = await db
    .from("notifications")
    .select("id")
    .eq("event_id", e.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (
    <>
      <header>
        <div>
          <p>
            {date(e.starts_at, true)} · {e.venue}
          </p>
          <h1>{e.title}</h1>
        </div>
        <Link className="btn" href={"/painel/eventos/" + e.id + "/convidados"}>
          Lista de convidados
        </Link>
      </header>
      {admin && (
        <Link href={"/admin/convites/" + e.id}>Configurar convite</Link>
      )}
      <WeddingTabs event={e} />
      <Live latest={data?.id || ""} />
      <Countdown at={e.starts_at} />
      <Stats
        values={{
          ...totals(rs),
          ...(e.capacity ? { "Limite de convidados": e.capacity } : {}),
        }}
      />
      <div className="box stack">
        <h2>Convite digital</h2>
        <p>
          {available(e)
            ? "Confirmações abertas até " + date(e.deadline, true)
            : "Confirmações públicas indisponíveis"}
        </p>
        <Links e={e} />
      </div>
      <Recent list={recent} companions={companions} />
    </>
  );
}
