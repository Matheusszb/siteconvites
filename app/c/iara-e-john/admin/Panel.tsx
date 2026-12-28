"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { send, endpoint } from "../request";
import {
  formatPrice,
  gifts as catalog,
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
function GiftPrice({ id }: { id: number }) {
  const product = catalog.find((g) => g.id === id);
  return product?.price ? <p>{formatPrice(product.price)}</p> : null;
}
function Gifts({ gifts }: { gifts: Gift[] }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden && !document.activeElement?.closest("form"))
        router.refresh();
    };
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 15000);
    return () => {
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
    };
  }, [router]);
  const { run, status, busy } = useAction();
  return (
    <section>
      <h2>Presentes</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            d = new FormData(form);
          if (
            await run({
              op: "add",
              title: d.get("title"),
              category: Number(d.get("category")),
            })
          )
            form.reset();
        }}
      >
        <label>
          Nome do presente
          <input required name="title" maxLength={100} />
        </label>
        <label>
          Categoria
          <select name="category">
            {categories.map((c, i) => (
              <option key={i} value={i}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <button className={s.action} disabled={busy}>
          Adicionar presente
        </button>
      </form>
      {status}
      {[...gifts]
        .sort(
          (a, b) =>
            Number(b.state === "reservado") - Number(a.state === "reservado"),
        )
        .map((g) => (
          <article key={g.id}>
            <div>
              <strong>{g.title}</strong>
              <GiftPrice id={g.id} />
              <p>
                {g.state === "reservado" && g.method
                  ? "Aguardando aprovação"
                  : g.state}
                {g.method && " · " + g.method}
                {g.guest && " · " + g.guest}
              </p>
            </div>
            {g.state === "reservado" && (
              <button
                disabled={busy}
                onClick={() => run({ op: "confirm", id: g.id, guest: g.guest })}
              >
                {g.method === "Pix"
                  ? "Confirmar Pix"
                  : g.method
                    ? "Confirmar compra"
                    : "Confirmar presente"}
              </button>
            )}
            {g.state !== "disponível" && (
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
            )}
          </article>
        ))}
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
  photos,
  answers,
  event,
  qr,
  url,
}: {
  gifts: Gift[];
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
        <Gifts gifts={gifts} />
      ) : (
        <Photos photos={photos} qr={qr} url={url} />
      )}
    </>
  );
}
