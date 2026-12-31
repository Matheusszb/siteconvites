import WeddingTabs from "../presentes/Tabs";
import { eventById, rows } from "@/lib/db";
import List from "./List";
import { Live } from "../../../../Live";
import Link from "next/link";
export const metadata = { title: "Convidados" };
export default async function Guests({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { event: e } = await eventById((await params).id);
  const [guests, list] = await Promise.all([
    rows("guests", e.id),
    rows("rsvp_submissions", e.id),
  ]);
  return (
    <>
      <Link href={"/painel/eventos/" + e.id}>← {e.title}</Link>
      <WeddingTabs event={e} />
      <h1>Convidados</h1>
      {e.slug==="iara-e-john" && <Link href="/c/iara-e-john/admin">Gerenciar presentes e fotos</Link>}
      <Live
        latest={
          list
            .map((x) => x.created_at)
            .sort()
            .at(-1) || ""
        }
      />
      <List guests={guests} list={list} event={e} />
    </>
  );
}
