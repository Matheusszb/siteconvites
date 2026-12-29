"use client";
import { useState } from "react";
import { Guest, Submission, EventRow, mask, date } from "@/lib/model";
import { Modal, Phone, Form } from "@/app/forms";
import RSVP from "@/app/invitation/RSVP";
import { manage, removeGroup, updateGuestCategory } from "./manage";
import { Download } from "lucide-react";
import { arrivals, beachSlug } from "@/lib/beach";
import { updateAnswers } from "./manage";
export default function List({
  guests,
  list,
  event,
}: {
  guests: Guest[];
  list: Submission[];
  event: EventRow;
}) {
  const [search, set] = useState(""),
    [filter, choose] = useState(""),
    [error, warn] = useState("");
  const groups = new Map(list.map((r) => [r.id, r]));
  const jamyle = event.slug === "jamyle";
  const beach = event.slug === beachSlug;
  const lucilia = event.slug === "lucilia-e-pedro-henrique";
  const wedding =
    event.slug === "gleidson-e-irene" ||
    lucilia ||
    event.slug === "iara-e-john";
  const [arrival, setArrival] = useState("");
  const filtered = guests
    .filter(
      (g) =>
        (!arrival || groups.get(g.submission_id)?.arrival === arrival) &&
        g.name
          .toLocaleLowerCase("pt-BR")
          .includes(search.trim().toLocaleLowerCase("pt-BR")) &&
        (!filter ||
          filter === g.status ||
          (g.status === "confirmed" &&
            (filter === "present"
              ? g.attended
              : filter === "absent" && !g.attended))),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  async function download(type: string) {
    warn("");
    try {
      const { exportList } = await import("@/lib/export");
      await exportList(
        type,
        event.slug,
        filtered.map((g) => {
          const r = groups.get(g.submission_id);
          return [
            g.name,
            ...(jamyle ? [String(g.age ?? "Não informada")] : []),
            r?.contact || "",
            mask(r?.phone || ""),
            g.status === "confirmed" ? "Confirmado" : "Cancelado",
            g.attended ? "Sim" : "Não",
            String(r?.quantity ?? ""),
            r?.created_at ? date(r.created_at, true) : "",
            ...(beach
              ? [r?.arrival ? arrivals[r.arrival] : "", r?.guess || ""]
              : []),
            ...(wedding
              ? [
                  r?.attendance === false ? "Não comparecerá" : "Confirmada",
                  r?.message || "",
                ]
              : []),
            ...(lucilia
              ? [
                  g.category === "child"
                    ? "Criança"
                    : g.category === "adult"
                      ? "Adulto"
                      : "Não informado",
                ]
              : []),
          ];
        }),
      );
    } catch {
      warn("Não foi possível exportar a lista.");
    }
  }
  return (
    <>
      <div className="fields">
        <label>
          Pesquisar por nome
          <input
            type="search"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Filtrar
          <select value={filter} onChange={(e) => choose(e.target.value)}>
            <option value="">Todos</option>
            <option value="confirmed">Confirmados</option>
            <option value="cancelled">Cancelados</option>
            <option value="present">Presentes</option>
            <option value="absent">Ainda não chegaram</option>
          </select>
        </label>
        {beach && (
          <label>
            Previsão de chegada
            <select
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
            >
              <option value="">Todas</option>
              {Object.entries(arrivals).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="actions">
        <RSVP manual slug={event.slug} limit={event.per_group} id={event.id} />
        {(beach || lucilia || event.slug === "felipe-e-mirella"
          ? ["PDF", "CSV", "XLSX"]
          : ["PDF", "XLSX"]
        ).map((t) => (
          <button
            disabled={!filtered.length}
            key={t}
            className="btn light"
            onClick={() => download(t)}
          >
            <Download />
            Exportar {t}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <section className="box">
        <h2>Lista de convidados ({filtered.length})</h2>
        {lucilia && (
          <p>
            Confirmados: {guests.filter((g) => g.status === "confirmed").length}{" "}
            · Adultos:{" "}
            {
              guests.filter(
                (g) => g.status === "confirmed" && g.category === "adult",
              ).length
            }{" "}
            · Crianças:{" "}
            {
              guests.filter(
                (g) => g.status === "confirmed" && g.category === "child",
              ).length
            }{" "}
            · Sem classificação:{" "}
            {
              guests.filter((g) => g.status === "confirmed" && !g.category)
                .length
            }{" "}
            · Recusas: {list.filter((r) => r.attendance === false).length}
          </p>
        )}
        {!filtered.length && (
          <p className="empty">Nenhum convidado encontrado.</p>
        )}
        {filtered.map((g) => {
          const r = groups.get(g.submission_id);
          const fields = (
            <>
              <input type="hidden" name="event" value={event.id} />
              <input type="hidden" name="guest" value={g.id} />
            </>
          );
          return (
            <article key={g.id} className="row">
              <div>
                <h3>{g.name}</h3>
                {jamyle && (
                  <p>
                    Idade:{" "}
                    {g.age == null
                      ? "não informada"
                      : g.age + (g.age === 1 ? " ano" : " anos")}
                  </p>
                )}
                {lucilia && (
                  <p>
                    {g.category === "child"
                      ? "Criança"
                      : g.category === "adult"
                        ? "Adulto"
                        : "Classificação não informada"}
                  </p>
                )}
                {beach && r?.arrival && <p>Chegada · {arrivals[r.arrival]}</p>}
                {beach && r?.guess && <p>Palpite · {r.guess}</p>}
                {wedding && g.position === 1 && r?.message && (
                  <p>Mensagem aos noivos · {r.message}</p>
                )}
                <p>
                  Grupo de {r?.contact} · {mask(r?.phone || "")}
                </p>
                {r && (
                  <p>
                    {r.quantity} {r.quantity === 1 ? "pessoa" : "pessoas"} ·{" "}
                    {date(r.created_at, true)}
                  </p>
                )}
              </div>
              <div className="actions">
                {g.status === "cancelled" ? (
                  <span>
                    {wedding && r?.attendance === false
                      ? "Não comparecerá"
                      : "Cancelado"}
                  </span>
                ) : (
                  <div className="actions">
                    <Form
                      action={manage}
                      label={
                        g.attended ? "Presente · desfazer" : "Marcar presença"
                      }
                    >
                      {fields}
                      <input type="hidden" name="op" value="attendance" />
                      <input
                        type="hidden"
                        name="present"
                        value={String(!g.attended)}
                      />
                    </Form>
                  </div>
                )}
                <Modal title="Editar convidado" button="Editar">
                  <Form action={manage} label="Salvar alterações">
                    {fields}
                    <input type="hidden" name="op" value="edit" />
                    <label>
                      Nome completo
                      <input required name="name" defaultValue={g.name} />
                    </label>
                    {jamyle && (
                      <label>
                        Idade em anos
                        <input
                          name="age"
                          inputMode="numeric"
                          pattern="[0-9]+"
                          required={g.age != null}
                          defaultValue={g.age ?? ""}
                          placeholder="Não informada"
                        />
                      </label>
                    )}
                    <Phone label="Telefone do grupo" value={r?.phone} />
                  </Form>
                  {lucilia && (
                    <Form action={updateGuestCategory} label="Salvar categoria">
                      {fields}
                      <label>
                        Categoria do convidado
                        <select
                          name="category"
                          defaultValue={g.category || ""}
                          required
                        >
                          <option value="" disabled>
                            Selecione
                          </option>
                          <option value="adult">Adulto</option>
                          <option value="child">Criança</option>
                        </select>
                      </label>
                    </Form>
                  )}
                  {beach && r && (
                    <Form
                      action={updateAnswers}
                      label="Salvar respostas do grupo"
                    >
                      <input type="hidden" name="event" value={event.id} />
                      <input type="hidden" name="submission" value={r.id} />
                      <label>
                        Chegada
                        <select
                          required
                          name="arrival"
                          defaultValue={r.arrival ?? ""}
                        >
                          <option disabled value="">
                            Selecione
                          </option>
                          {Object.entries(arrivals).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Palpite sobre a surpresa
                        <input
                          name="guess"
                          defaultValue={r.guess ?? ""}
                          maxLength={400}
                        />
                      </label>
                    </Form>
                  )}
                  <Form
                    action={manage}
                    label="Cancelar confirmação do grupo"
                    warning={
                      "Cancelar a confirmação de todo o grupo de " +
                      r?.contact +
                      " (" +
                      r?.quantity +
                      " pessoas)?"
                    }
                  >
                    {fields}
                    <input type="hidden" name="op" value="cancel" />
                  </Form>
                  {g.position === 1 && r && (
                    <Form
                      action={removeGroup}
                      label="Excluir grupo inteiro"
                      warning={
                        "Excluir permanentemente a confirmação de " +
                        r.contact +
                        " e os " +
                        r.quantity +
                        " nomes deste grupo? Esta ação não pode ser desfeita."
                      }
                    >
                      <input type="hidden" name="event" value={event.id} />
                      <input type="hidden" name="submission" value={r.id} />
                    </Form>
                  )}
                </Modal>
                <Form
                  action={manage}
                  label="Excluir convidado"
                  warning={
                    "Excluir permanentemente " +
                    g.name +
                    "? Apenas esta pessoa será removida. Se for a última do grupo, a confirmação também será excluída."
                  }
                >
                  {fields}
                  <input type="hidden" name="op" value="delete" />
                </Form>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
