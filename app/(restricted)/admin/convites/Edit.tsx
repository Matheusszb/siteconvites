import { accessLabel } from "@/lib/client-login";
import { clients, rows } from "@/lib/db";
import { Form, Phone } from "@/app/forms";
import { labels, local, EventRow } from "@/lib/model";
import { pages, reviewOnly } from "@/lib/registry";
import { save, remove } from "../actions";
import Share from "@/app/modelos/Share";
import { beachSlug } from "@/lib/beach";
import { slug as externalWedding } from "@/app/c/ana-laura-e-joao-victor/details";
import { modelHosts, modelPath } from "@/lib/portfolio";
import { event as moises } from "@/convites/aniversariomoises/config";
import { slug as melinda } from "@/app/c/melinda/details";
import luciliaShare from "@/app/c/lucilia-e-pedro-henrique/share.json";
export default async function Edit({
  e,
  defaults,
}: {
  e?: EventRow;
  defaults?: Pick<
    EventRow,
    "title" | "kind" | "slug" | "hosts" | "venue" | "address" | "per_group"
  > &
    Partial<Pick<EventRow, "starts_at" | "deadline" | "whatsapp">>;
}) {
  const values = e ?? defaults;
  const external = values?.slug === externalWedding;
  const privateReview = values && reviewOnly(values.slug);
  const people = await clients(),
    members = e ? await rows("event_members", e.id) : [];
  return (
    <div className="box stack">
      {values?.slug === "ana-carolina" && (!e || e.status === "draft") && (
        <p>
          O briefing não informa um prazo de confirmação. Defina o prazo,
          vincule os responsáveis e abra as confirmações quando o convite
          estiver pronto para compartilhar.
        </p>
      )}
      {values?.slug === moises.slug && !e && (
        <p>
          Aniversário em {moises.dateLabel}, na {moises.venue}. Preencha o
          horário, o endereço completo e o prazo de confirmação antes de salvar.
          Depois, selecione os clientes responsáveis e o status desejado.
        </p>
      )}
      {values?.slug === beachSlug && (
        <p>
          Para liberar as rotas de navegação, substitua a região pelo endereço
          completo da casa.
        </p>
      )}
      <section>
        <h2>Modelos criados</h2>
        <p>
          {values?.slug === beachSlug
            ? "Este modelo usa nomes, retratos, datas e localização de exemplo."
            : "Ao salvar, o modelo é atualizado automaticamente com os nomes e o tipo de evento, usando data e local de exemplo."}{" "}
          Ele permanece na vitrine mesmo se você desativar, arquivar ou excluir
          o evento. A remoção do modelo é feita pelo Codex no VS Code.
        </p>
        {e && (
          <Share
            admin
            path={modelPath(e.id)}
            revision={
              e.slug === luciliaShare.slug ? luciliaShare.revision : undefined
            }
            title={"Modelo de convite • " + modelHosts(e)}
          />
        )}
      </section>
      <p>
        {privateReview
          ? values.slug === melinda
            ? "Prévia privada. A publicação aguarda o telefone autorizado desta festa em WHATSAPP_RESPONSAVEL (app/c/melinda/details.ts)."
            : "Prévia privada. Salve o rascunho e vincule os responsáveis. A publicação aguarda o vídeo de abertura."
          : values && pages.includes(values.slug)
            ? "Página personalizada disponível."
            : "O modelo usa o visual padrão até a arte ficar pronta. O convite para convidados exige uma página personalizada."}
      </p>
      <Form action={save} label="Salvar convite">
        {e && (
          <>
            <input type="hidden" name="id" value={e.id} />
            <input type="hidden" name="updated_at" value={e.updated_at} />
          </>
        )}
        <div className="fields">
          {(
            [
              ["title", "Nome do evento"],
              ["hosts", "Nomes dos responsáveis"],
              ["kind", "Tipo de evento"],
              ["slug", "Slug do link"],
              ["venue", "Local"],
              ["address", "Endereço"],
            ] as const
          ).map(([k, l]) => (
            <label key={k}>
              {l}
              <input
                name={k}
                readOnly={external && k === "slug"}
                required
                minLength={2}
                defaultValue={values?.[k]}
                pattern={k === "slug" ? "[a-z0-9]+(\\-[a-z0-9]+)*" : undefined}
              />
            </label>
          ))}
          <label>
            Data e hora do evento (Brasília)
            <input
              required
              type="datetime-local"
              name="starts_at"
              defaultValue={values?.starts_at ? local(values.starts_at) : ""}
            />
          </label>
          {!external && (
            <label>
              Prazo (Brasília)
              <input
                required
                type="datetime-local"
                step={1}
                name="deadline"
                defaultValue={
                  values?.deadline &&
                  local(values.deadline) + ":" + values.deadline.slice(17, 19)
                }
              />
            </label>
          )}
          <label>
            Expiração do convite (Brasília, opcional)
            <input
              type="datetime-local"
              step={1}
              name="expires_at"
              defaultValue={
                e?.expires_at
                  ? local(e.expires_at) + ":" + e.expires_at.slice(17, 19)
                  : ""
              }
            />
            <small>
              Para manter o convite disponível após o prazo de confirmação,
              deixe em branco.
            </small>
          </label>
          {external ? (
            <p>
              Os convidados confirmam presença no Casar.com. Os prazos e limites
              de confirmação são definidos lá.
            </p>
          ) : (
            <>
              <Phone
                optional
                field="whatsapp"
                value={values?.whatsapp?.slice(2)}
                label="WhatsApp de destino com DDD (opcional)"
              />
              <label>
                Pessoas por confirmação
                <input
                  required
                  type="number"
                  min="1"
                  max="200"
                  name="per_group"
                  defaultValue={values?.per_group ?? 20}
                />
              </label>
              <label>
                Limite total (opcional)
                <input
                  type="number"
                  min="1"
                  name="capacity"
                  defaultValue={e?.capacity ?? ""}
                />
              </label>
            </>
          )}
          <label>
            Status
            <select name="status" defaultValue={e?.status || "draft"}>
              {Object.entries(labels).map(([v, l]) => (
                <option
                  value={v}
                  key={v}
                  disabled={
                    v === "active" && privateReview && e?.status !== "active"
                  }
                >
                  {l}
                </option>
              ))}
            </select>
          </label>
          {!external && (
            <label className="check">
              <input
                name="accepting"
                type="checkbox"
                defaultChecked={e?.accepting ?? true}
              />
              Confirmações abertas
            </label>
          )}
        </div>
        <fieldset>
          <legend>Clientes responsáveis</legend>
          {people.length === 0 && <p>Cadastre os clientes para vinculá-los.</p>}
          {people.map((p) => (
            <label className="check" key={p.id}>
              <input
                name="members"
                type="checkbox"
                defaultChecked={members.some((m) => m.user_id === p.id)}
                value={p.id}
              />
              {p.name} · {accessLabel(p.email)} {!p.active && "(inativo)"}
            </label>
          ))}
        </fieldset>
      </Form>
      {e && (
        <Form
          action={remove}
          label="Excluir evento"
          warning={
            "Excluir " +
            e.title +
            " e todas as confirmações? Esta ação é permanente. O modelo público continuará na seção Modelos criados."
          }
        >
          <input type="hidden" name="id" value={e.id} />
        </Form>
      )}
    </div>
  );
}
