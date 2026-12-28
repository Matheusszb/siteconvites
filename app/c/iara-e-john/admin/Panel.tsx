"use client";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { send, endpoint } from "../request";
import {
  formatPrice,
  giftImage,
  categories,
  slug,
  type Answer,
  type Gift,
  type Photo,
} from "../details";
import s from "../style.module.css";
function useAction() {
  const router = useRouter();
  const [busy, lock] = useState(false),
    [error, warn] = useState("");
  async function run(data: object) {
    warn("");
    lock(true);
    try {
      await send(data);
      router.refresh();
      return true;
    } catch (e) {
      warn(e instanceof Error ? e.message : "Falha ao salvar.");
      return false;
    } finally {
      lock(false);
    }
  }
  return { run, busy, status: error ? <p role="alert">{error}</p> : null };
}
export function Login() {
  const { run, busy, status } = useAction();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run({
          op: "login",
          password: new FormData(e.currentTarget).get("password"),
        });
      }}
    >
      <h1>Painel dos noivos</h1>
      <label>
        Senha local
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </label>
      {status}
      <button disabled={busy} className={s.action}>
        Entrar
      </button>
    </form>
  );
}
function Guests({ answers }: { answers: Answer[] }) {
  const [search, set] = useState("");
  const { run, busy, status } = useAction();
  const visible = answers.filter((a) =>
    (a.names.join(" ") + " " + a.phone)
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <section>
      <h2>Convidados</h2>
      <strong>
        Total de convidados confirmados:{" "}
        {answers.reduce((n, a) => n + (a.attendance ? a.names.length : 0), 0)}
      </strong>
      <label>
        Pesquisar convidado
        <input type="search" onChange={(e) => set(e.target.value)} />
      </label>
      <button
        className={s.action}
        onClick={async () => {
          const { exportList } = await import("@/lib/export");
          await exportList(
            "PDF",
            slug,
            visible.flatMap((a) =>
              a.names.map((n) => [
                n,
                a.names[0],
                a.phone,
                a.attendance ? "Confirmado" : "Cancelado",
                "",
                String(a.names.length),
                "",
                a.attendance ? "Sim" : "Não",
                "",
              ]),
            ),
          );
        }}
      >
        Exportar PDF
      </button>
      {status}
      {visible.map((a) => (
        <article key={a.id}>
          <div>
            <strong>{a.names.join(", ")}</strong>
            <p>
              {a.phone} · {a.attendance ? "Presença confirmada" : "Ausência"}
            </p>
          </div>
          <button
            disabled={busy}
            onClick={() =>
              confirm("Excluir a resposta do grupo de " + a.names[0] + "?") &&
              run({ op: "remove", id: a.id })
            }
          >
            Excluir resposta
          </button>
        </article>
      ))}
    </section>
  );
}
function ProductEditor({ gift, close }: { gift?: Gift; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [photo, show] = useState<File>();
  const [source, display] = useState<string>();
  const { run, busy, status } = useAction();
  const [error, warn] = useState("");
  const original = gift && giftImage(gift);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!photo) return;
    const href = URL.createObjectURL(photo);
    display(href);
    return () => URL.revokeObjectURL(href);
  }, [photo]);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const value = String(form.get("price")).trim();
    const parsed = /^(?:\d{1,6}|\d{1,3}\.\d{3})(?:[.,]\d{1,2})?$/.test(value);
    const cents = Math.round(
      Number(value.replace(/[.](?=\d{3}(?:,|$))/, "").replace(",", ".")) * 100,
    );
    if (!parsed || !cents) return warn("Informe um preço válido, como 149,90.");
    if (photo && photo.size > 4200000)
      return warn("Selecione uma foto de até 4 MB.");
    warn("");
    form.set("op", "product");
    form.set("price", String(cents));
    if (gift) form.set("id", String(gift.id));
    if (await run(form)) close();
  }
  return (
    <dialog
      ref={dialog}
      className={s.productEditor}
      aria-labelledby="product-edit-title"
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <button
        type="button"
        className="close"
        aria-label="Fechar"
        disabled={busy}
        onClick={close}
      >
        <X size={21} />
      </button>
      <h2 id="product-edit-title">
        {gift ? "Editar presente" : "Adicionar presente"}
      </h2>
      <form onSubmit={save}>
        <label className={s.photoField}>
          {source || original ? (
            <img
              src={source || original}
              width={110}
              height={88}
              alt="Imagem do presente"
            />
          ) : (
            <ImagePlus size={36} />
          )}
          <span>
            {original || photo ? "Trocar imagem" : "Imagem do presente"}
            <input
              type="file"
              name="artwork"
              required={!original}
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
              onChange={(e) => {
                display(undefined);
                show(e.currentTarget.files?.[0]);
              }}
            />
            <small>Até 4 MB. A imagem será otimizada em WebP.</small>
          </span>
        </label>
        <label>
          Nome do presente
          <input
            required
            name="title"
            minLength={2}
            maxLength={100}
            defaultValue={gift?.title}
          />
        </label>
        <div className={s.giftFields}>
          <label>
            Preço (R$)
            <input
              required
              name="price"
              inputMode="decimal"
              defaultValue={
                gift?.price
                  ? (gift.price / 100).toFixed(2).replace(".", ",")
                  : ""
              }
              placeholder="149,90"
              maxLength={12}
            />
          </label>
          <label>
            Categoria
            <select name="category" required defaultValue={gift?.category ?? 0}>
              {categories.map((c, i) => (
                <option key={c} value={i}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Link do produto na loja
          <input
            name="url"
            type="url"
            required
            maxLength={2048}
            defaultValue={gift?.url}
            placeholder="https://loja.com.br/produto"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {status}
        <button disabled={busy} className={s.action} type="submit">
          {busy
            ? "Salvando…"
            : gift
              ? "Salvar alterações"
              : "Adicionar presente"}
        </button>
      </form>
    </dialog>
  );
}

function PaymentLink({ payment }: { payment: string }) {
  const { run, status, busy } = useAction();
  const [saved, notify] = useState(false);
  return (
    <form
      className={s.paymentEditor}
      onSubmit={async (e) => {
        e.preventDefault();
        const next = String(new FormData(e.currentTarget).get("url")).trim();
        notify(false);
        if (
          next !== payment &&
          !window.confirm(
            "Usar este link para todos os presentes via Pix?\n" + next,
          )
        )
          return;
        if (await run({ op: "payment", url: next })) notify(true);
      }}
    >
      <label>
        Link Pix dos noivos
        <input
          name="url"
          required
          type="url"
          pattern="https://.+"
          maxLength={2048}
          placeholder="https://"
          defaultValue={payment}
          onInput={() => notify(false)}
        />
      </label>
      <button className={s.action} disabled={busy}>
        Salvar link Pix
      </button>
      {status}
      {saved && <p role="status">Link Pix atualizado.</p>}
    </form>
  );
}
function Gifts({ gifts, payment }: { gifts: Gift[]; payment: string }) {
  const [editor, edit] = useState<Gift | "add" | null>(null);
  const router = useRouter();
  useEffect(() => {
    if (editor) return;
    const refresh = () => {
      if (!document.hidden && !document.activeElement?.closest("form,select"))
        router.refresh();
    };
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 15000);
    return () => {
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
    };
  }, [router, editor]);
  const { run, status, busy } = useAction();
  return (
    <section className={s.giftCenter}>
      <h2>Presentes</h2>
      <PaymentLink payment={payment} />
      <div className={s.giftBar}>
        <p>
          {gifts.length} presentes ·{" "}
          {gifts.filter((g) => g.state === "reservado").length} aguardando
          aprovação
        </p>
        <button className={s.action} onClick={() => edit("add")}>
          Adicionar presente
        </button>
      </div>
      {status}
      {gifts.map((g, i) => {
        const image = giftImage(g);
        return (
          <article key={g.id}>
            {image && (
              <img
                className={s.panelPhoto}
                alt=""
                src={image}
                width={80}
                height={64}
                loading="lazy"
              />
            )}
            <div className={s.productInfo}>
              <strong>{g.title}</strong>
              <p>
                {categories[g.category]}
                {g.price && " · " + formatPrice(g.price)}
              </p>
              <p>
                {g.state === "reservado" && g.method
                  ? "Aguardando aprovação"
                  : g.state}
                {g.method && " · " + g.method}
                {g.guest && " · " + g.guest}
              </p>
            </div>
            <div className={s.giftButtons}>
              <label>
                Posição
                <select
                  aria-label={"Posição de " + g.title}
                  disabled={busy}
                  value={i + 1}
                  onChange={(e) =>
                    void run({
                      op: "move",
                      id: g.id,
                      position: Number(e.target.value),
                    })
                  }
                >
                  {gifts.map((_, index) => (
                    <option value={index + 1} key={index}>
                      {index + 1}
                    </option>
                  ))}
                </select>
              </label>
              <button disabled={busy} onClick={() => edit(g)}>
                Editar
              </button>
              {g.state === "disponível" ? (
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm("Excluir " + g.title + " da lista de presentes?") &&
                    run({ op: "archive", id: g.id })
                  }
                >
                  Excluir
                </button>
              ) : (
                <>
                  {g.state === "reservado" && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        run({ op: "confirm", id: g.id, guest: g.guest })
                      }
                    >
                      {g.method === "Pix"
                        ? "Confirmar Pix"
                        : g.method
                          ? "Confirmar compra"
                          : "Confirmar presente"}
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Disponibilizar " + g.title + "?") &&
                      run({
                        op: "release",
                        id: g.id,
                        previous: g.state,
                        guest: g.guest,
                      })
                    }
                  >
                    {g.state === "reservado"
                      ? "Liberar presente"
                      : "Reativar presente"}
                  </button>
                </>
              )}
            </div>
          </article>
        );
      })}
      {editor && (
        <ProductEditor
          gift={editor === "add" ? undefined : editor}
          close={() => edit(null)}
        />
      )}
    </section>
  );
}
function Photos({
  photos,
  qr,
  url,
}: {
  photos: Photo[];
  qr: string;
  url: string;
}) {
  const { run, status, busy } = useAction();
  const [progress, set] = useState("");
  async function download() {
    try {
      const { Zip, ZipPassThrough } = await import("fflate");
      const chunks: BlobPart[] = [];
      const zip = new Zip((err, chunk, final) => {
        if (err) throw err;
        chunks.push(new Uint8Array(chunk));
        if (final) {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(
            new Blob(chunks, { type: "application/zip" }),
          );
          link.download = "album.zip";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 60000);
          set("");
        }
      });
      for (const [i, p] of photos.entries()) {
        set("Baixando " + (i + 1) + " de " + photos.length);
        const response = await fetch(endpoint + "?photo=" + p.id);
        if (!response.ok) throw Error();
        const entry = new ZipPassThrough(p.id + ".jpg");
        zip.add(entry);
        entry.push(new Uint8Array(await response.arrayBuffer()), true);
      }
      zip.end();
    } catch {
      set("Falha ao baixar. Atualize a página e tente novamente.");
    }
  }
  return (
    <section>
      <h2>Álbum dos noivos</h2>
      <div className={s.print}>
        <h3>Compartilhe suas memórias</h3>
        <img
          src={qr}
          width={245}
          height={245}
          alt="QR Code para envio de fotos"
        />
        <p>{url}</p>
      </div>
      <a href={qr} download="qr-fotos.png">
        Baixar QR das fotos
      </a>{" "}
      <button onClick={() => window.print()}>Imprimir QR</button>
      <h3>{photos.length} foto(s)</h3>
      <button
        disabled={busy || !photos.length || progress.startsWith("Baixando")}
        className={s.action}
        onClick={download}
      >
        Baixar todas as fotos
      </button>
      <p role="status">{progress}</p>
      {status}
      <div className={s.gallery}>
        {photos.map((p) => {
          const src = endpoint + "?photo=" + p.id;
          return (
            <figure key={p.id}>
              <a target="_blank" href={src} rel="noreferrer">
                <img loading="lazy" src={src} alt={"Foto de " + p.guest} />
              </a>
              <figcaption>{p.guest}</figcaption>
              <a download={p.id + ".jpg"} href={src}>
                Baixar
              </a>
              <button
                disabled={busy}
                onClick={() =>
                  confirm("Excluir esta foto?") &&
                  run({ op: "erase", id: p.id })
                }
              >
                Excluir
              </button>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
export default function Panel({
  gifts,
  payment,
  photos,
  answers,
  event,
  qr,
  url,
}: {
  gifts: Gift[];
  payment: string;
  photos: Photo[];
  answers: Answer[] | null;
  event: string;
  qr: string;
  url: string;
}) {
  const [tab, set] = useState(answers ? 0 : 1);
  return (
    <>
      <div className={s.tabs}>
        {["Convidados", "Presentes", "Fotos"].map((name, i) =>
          !answers && !i ? (
            <a
              className={s.action}
              key={name}
              href={"/painel/eventos/" + event + "/convidados"}
            >
              {name}
            </a>
          ) : (
            <button key={name} onClick={() => set(i)} aria-pressed={tab === i}>
              {name}
            </button>
          ),
        )}
      </div>
      {tab === 0 && answers ? (
        <Guests answers={answers} />
      ) : tab === 1 ? (
        <Gifts gifts={gifts} payment={payment} />
      ) : (
        <Photos photos={photos} qr={qr} url={url} />
      )}
    </>
  );
}
