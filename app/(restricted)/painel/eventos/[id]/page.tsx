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
      <Recent list={rs} />
    </>
  );
}
