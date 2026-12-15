import { clients, rows } from "@/lib/db";
import { Profile, mask } from "@/lib/model";
import { Modal } from "@/app/forms";
import { accessLabel } from "@/lib/client-login";
import ClientForm from "./ClientForm";
import Link from "next/link";
export const metadata = { title: "Clientes" };
function Edit({ p }: { p?: Profile }) {
  return (
    <Modal
      title={p ? "Editar cliente" : "Novo cliente"}
      button={p ? "Editar" : "+ Novo cliente"}
    >
      <ClientForm p={p} />
    </Modal>
  );
}
export default async function Clients() {
  const people = await clients(),
    events = await rows("events"),
    members = await rows("event_members");
  return (
    <>
      <header>
        <h1>Clientes</h1>
        <Edit />
      </header>
      <div className="box">
        <p>
          Vincule os responsáveis em{" "}
          <Link href="/admin/convites">Convites</Link>.
        </p>
        {people.map((p) => (
          <article className="row" key={p.id}>
            <div>
              <h3>
                {p.name} · {p.active ? "Ativo" : "Desativado"}
              </h3>
              <p>
                {accessLabel(p.email)} {mask(p.phone || "")}
              </p>
              {events
                .filter((e) =>
                  members.some(
                    (m) => m.event_id === e.id && m.user_id === p.id,
                  ),
                )
                .map((e) => (
                  <Link
                    key={e.id}
                    className="mr-3"
                    href={"/admin/convites/" + e.id}
                  >
                    {e.title}
                  </Link>
                ))}
            </div>
            <Edit p={p} />
          </article>
        ))}
        {!people.length && <p className="empty">Nenhum cliente cadastrado.</p>}
      </div>
    </>
  );
}
