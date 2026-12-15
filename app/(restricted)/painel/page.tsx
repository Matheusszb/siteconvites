import { rows, access } from "@/lib/db";
import { date, labels } from "@/lib/model";
import Link from "next/link";
import { Live } from "../Live";
import { redirect } from "next/navigation";
export const metadata = { title: "Meus eventos" };
export default async function Panel() {
  const { admin } = await access(),
    events = await rows("events");
  if (!admin && events.length === 1)
    redirect("/painel/eventos/" + events[0].id);
  return (
    <>
      <h1>Meus eventos</h1>
      <Live />
      {!events.length && (
        <p className="box">Nenhum evento vinculado à sua conta.</p>
      )}
      {events.map((e) => (
        <Link className="box row" key={e.id} href={"/painel/eventos/" + e.id}>
          <h2>{e.title}</h2>
          {date(e.starts_at, true)} · {labels[e.status]}
        </Link>
      ))}
    </>
  );
}
