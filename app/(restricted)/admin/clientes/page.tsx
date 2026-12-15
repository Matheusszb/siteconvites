import { clients, rows } from "@/lib/db";
import { Profile, mask } from "@/lib/model";
import { Form, Modal, Phone } from "@/app/forms";
import { client } from "../actions";
import Link from "next/link";
export const metadata = { title: "Clientes" };
function Edit({ p }: { p?: Profile }) {
  return (
    <Modal
      title={p ? "Editar cliente" : "Novo cliente"}
      button={p ? "Editar" : "+ Novo cliente"}
    >
      <Form
        action={client}
        label={p ? "Salvar alterações" : "Enviar convite de ativação"}
      >
        {p && <input type="hidden" name="id" value={p.id} />}
        <label>
          Nome
          <input required name="name" defaultValue={p?.name} maxLength={120} />
        </label>
        <label>
          E-mail de acesso
          <input required type="email" name="email" defaultValue={p?.email} />
        </label>
        <Phone optional value={p?.phone || ""} />
        {p && (
          <>
            <label className="check">
              <input type="checkbox" defaultChecked={p.active} name="active" />{" "}
              Acesso ativo
            </label>
            <p>
              Verifique a identidade do titular antes de alterar o e-mail de
              acesso.
            </p>
          </>
        )}
      </Form>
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
                {p.email} {mask(p.phone || "")}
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
