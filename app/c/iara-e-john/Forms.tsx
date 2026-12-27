"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  Check,
  Copy,
  Gift as Box,
  ImagePlus,
  MessageCircle,
  Minus,
  Plus,
} from "lucide-react";
import { Phone, Modal } from "@/app/forms";
import { Challenge } from "@/app/invitation/RSVP";
import { submit } from "@/app/invitation/submit";
import { group, name } from "@/lib/model";
import {
  whatsapp,
  pix,
  payment,
  media,
  slug,
  categories,
  gifts,
  products,
  type Gift,
  type Settings,
} from "./details";
import { send, endpoint } from "./request";
import s from "./style.module.css";

function Guest() {
  return (
    <label>
      Nome completo
      <input
        autoComplete="name"
        name="guest"
        required
        minLength={2}
        maxLength={120}
      />
    </label>
  );
}
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Tente novamente.";
const wa = (body: string) =>
  "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(body);
export function Response({ settings }: { settings: Settings }) {
  const [attendance, set] = useState(true),
    [extra, count] = useState(0),
    [error, warn] = useState(""),
    [url, success] = useState(""),
    [busy, lock] = useState(false),
    [attempt, retry] = useState(0);
  const request = useRef("");
  async function answer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (settings.preview)
      return warn("A confirmação estará disponível no convite publicado.");
    const data = new FormData(e.currentTarget);
    request.current ||= crypto.randomUUID();
    const parsed = group.safeParse({
      names: data.getAll("guest"),
      tel: data.get("phone"),
      request_key: request.current,
    });
    if (!parsed.success)
      return warn(
        "Confira o telefone com DDD e os nomes completos, sem números.",
      );
    warn("");
    lock(true);
    try {
      const { names, tel } = parsed.data;
      if (settings.id) {
        const result = await submit({
          ...parsed.data,
          attendance,
          slug,
          id: settings.id,
          manual: false,
          website: data.get("website") ?? "",
          token: String(data.get("cf-turnstile-response") || ""),
        });
        if ("error" in result) {
          warn(result.error);
          retry(attempt + 1);
          return;
        }
      } else await send({ ...parsed.data, attendance, op: "answer" });
      success(
        wa(
          "Olá, Iara e John! " +
            (attendance
              ? "Confirmo minha presença."
              : "Não poderei comparecer.") +
            "\nNome: " +
            names[0] +
            "\nTelefone: " +
            tel +
            (attendance
              ? "\nAcompanhantes: " + (names.slice(1).join(", ") || "Nenhum")
              : ""),
        ),
      );
    } catch {
      warn("Não foi possível salvar sua resposta. Tente novamente.");
    } finally {
      lock(false);
    }
  }
  if (!settings.open) return <p>Confirmações encerradas.</p>;
  if (url)
    return (
      <div role="status">
        <p>Resposta registrada. Agradecemos pelo carinho!</p>
        <a href={url} className={s.action} target="_blank" rel="noreferrer">
          <MessageCircle />
          Encaminhar pelo WhatsApp
        </a>
      </div>
    );
  return (
    <form onSubmit={answer} onChange={() => (request.current = "")}>
      <Guest />
      <Phone />
      <input
        type="text"
        name="website"
        hidden
        autoComplete="off"
        tabIndex={-1}
      />
      <label>
        Você poderá comparecer?
        <select
          value={String(attendance)}
          onChange={(e) => set(e.target.value === "true")}
        >
          <option value="true">Sim, estarei presente</option>
          <option value="false">Não poderei comparecer</option>
        </select>
      </label>
      {attendance && settings.limit > 1 && (
        <>
          <div className={s.step}>
            Acompanhantes
            <button
              aria-label="Remover acompanhante"
              type="button"
              disabled={!extra}
              onClick={() => count(extra - 1)}
            >
              <Minus />
            </button>
            <output>{extra}</output>
            <button
              aria-label="Adicionar acompanhante"
              type="button"
              disabled={extra >= settings.limit - 1}
              onClick={() => count(extra + 1)}
            >
              <Plus />
            </button>
          </div>
          {Array.from({ length: extra }, (_, i) => (
            <label key={i}>
              Nome do acompanhante {i + 1}
              <input name="guest" required minLength={2} maxLength={120} />
            </label>
          ))}
        </>
      )}
      {settings.id && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        <Challenge attempt={attempt} />
      )}
      {error && <p role="alert">{error}</p>}
      <button className={s.action} disabled={busy}>
        {busy
          ? "Salvando…"
          : attendance
            ? "Confirmar presença"
            : "Enviar resposta"}
      </button>
    </form>
  );
}

function Reservation({
  gift,
  reload,
  preview,
}: {
  gift: Gift;
  reload: () => Promise<void>;
  preview?: boolean;
}) {
  const [error, warn] = useState(""),
    [busy, lock] = useState(false),
    [guest, set] = useState("");
  if (guest)
    return (
      <div role="status">
        <p>
          {gift.title} reservado para {guest}.
        </p>
        <a
          className={s.action}
          href={wa(
            "Olá, Iara e John! Sou " +
              guest +
              " e reservei o presente " +
              gift.title +
              ".",
          )}
        >
          Avisar pelo WhatsApp
        </a>
      </div>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (preview) return warn("Reserva disponível no convite publicado.");
        const who = String(new FormData(e.currentTarget).get("guest")).trim();
        lock(true);
        try {
          await send({ op: "reserve", id: gift.id, guest: who });
          set(who);
        } catch (err) {
          warn(message(err));
        } finally {
          lock(false);
          void reload();
        }
      }}
    >
      <Guest />
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} type="submit" className={s.action}>
        Reservar presente
      </button>
    </form>
  );
}
function Pix() {
  const [copied, set] = useState("");
  return (
    <div className={s.pix}>
      <h3>Presente via Pix</h3>
      <p>
        Contribua com qualquer valor usando a chave <strong>{pix}</strong>
      </p>
      <button
        className={s.ghost}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pix);
            set("Chave copiada");
          } catch {
            set("Selecione a chave acima para copiar.");
          }
        }}
      >
        {copied === "Chave copiada" ? <Check /> : <Copy />}
        {copied || "Copiar chave Pix"}
      </button>
      <a className={s.action} href={payment} target="_blank" rel="noreferrer">
        Presentear via Pix
      </a>
    </div>
  );
}
export function Presents({ preview }: { preview?: boolean }) {
  const [items, set] = useState<Gift[]>(preview ? gifts : []),
    [category, show] = useState(0),
    [error, warn] = useState(""),
    [loading, wait] = useState(!preview);
  async function reload() {
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw Error();
      set(await response.json());
      warn("");
    } catch {
      warn("Não foi possível atualizar a lista.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (preview) return;
    void reload();
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [preview]);
  const visible = items.filter((g) => g.category === category);
  return (
    <>
      <div className={s.tabs}>
        {categories.map((c, i) => (
          <button key={c} aria-pressed={category === i} onClick={() => show(i)}>
            {c}
          </button>
        ))}
      </div>
      {loading ? (
        <p>Carregando presentes…</p>
      ) : error ? (
        <p role="alert">
          {error} <button onClick={reload}>Tentar novamente</button>
        </p>
      ) : !visible.length ? (
        <p>Todos os presentes desta categoria já foram escolhidos.</p>
      ) : null}
      <div className={s.grid + " " + s.products}>
        {visible.map((g) => (
          <article key={g.id}>
            {g.id <= products.length ? (
              <img src={media + g.id + ".webp"} alt={g.title} loading="lazy" />
            ) : (
              <Box />
            )}
            <h3>{g.title}</h3>
            <Modal
              title={g.title}
              hideTrigger={g.state !== "disponível"}
              button="Escolher presente"
              triggerClass={s.ghost}
            >
              <Reservation gift={g} reload={reload} preview={preview} />
            </Modal>
            {g.state === "reservado" && <em>Reservado</em>}
          </article>
        ))}
      </div>
      <Pix />
    </>
  );
}

async function prepare(file: File) {
  if (
    file.size <= 4100000 &&
    ["image/jpeg", "image/webp", "image/png"].includes(file.type)
  )
    return file;
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1, 2800 / Math.max(bitmap.width, bitmap.height));
  canvas.width = bitmap.width * ratio;
  canvas.height = bitmap.height * ratio;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Confira o formato da foto."))),
      "image/jpeg",
      0.88,
    ),
  );
}
export function Album({ preview }: { preview?: boolean }) {
  const [progress, set] = useState(0),
    [error, warn] = useState(""),
    [done, success] = useState(false),
    [total, selected] = useState(0),
    [busy, lock] = useState(false);
  const pending = useRef<File[]>([]);
  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview) return warn("Envio disponível no convite publicado.");
    const form = e.currentTarget,
      guest = name.safeParse(new FormData(form).get("guest"));
    if (!guest.success) return warn("Confira seu nome.");
    if (!pending.current.length) return warn("Selecione as fotos para enviar.");
    lock(true);
    warn("");
    try {
      while (pending.current.length) {
        const file = pending.current[0],
          data = new FormData();
        data.set("guest", guest.data);
        data.set("photo", await prepare(file), "foto.jpg");
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", endpoint);
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable)
              set(
                Math.floor(
                  ((total - pending.current.length + ev.loaded / ev.total) *
                    100) /
                    total,
                ),
              );
          };
          xhr.onload = () =>
            xhr.status === 200
              ? resolve()
              : reject(
                  Error(
                    xhr.status === 413
                      ? "Foto muito grande."
                      : "Confira o arquivo e tente novamente.",
                  ),
                );
          xhr.timeout = 120000;
          xhr.ontimeout = () => reject(Error("Tempo de envio excedido."));
          xhr.onerror = () => reject(Error("Falha de conexão."));
          xhr.send(data);
        });
        pending.current.shift();
      }
      form.reset();
      set(100);
      success(true);
      selected(0);
    } catch (err) {
      warn(
        "Envio interrompido. " +
          message(err) +
          " Fotos pendentes: " +
          pending.current.length,
      );
    } finally {
      lock(false);
    }
  }
  return (
    <form onSubmit={upload}>
      <Guest />
      <label className={s.files}>
        <ImagePlus />
        {total ? total + " foto(s) selecionada(s)" : "Selecionar fotos"}
        <input
          type="file"
          accept="image/*"
          required
          multiple
          disabled={busy}
          onChange={(e) => {
            pending.current = Array.from(e.target.files || []);
            selected(pending.current.length);
            set(0);
            success(false);
            warn("");
          }}
        />
      </label>
      {(busy || done) && (
        <progress aria-label="Envio de fotos" max={100} value={progress} />
      )}
      {error && <p role="alert">{error}</p>}
      {done && (
        <p role="status">
          Fotos enviadas com sucesso! Obrigado por compartilhar esse momento.
        </p>
      )}
      <button className={s.action} disabled={busy}>
        {busy ? "Enviando " + progress + "%" : "Enviar fotos"}
      </button>
    </form>
  );
}
