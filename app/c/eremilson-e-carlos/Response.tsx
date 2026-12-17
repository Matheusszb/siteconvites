import { useState, useEffect, useRef, type RefObject } from "react";
import { X, Check, Download, MessageCircle, ArrowRight } from "lucide-react";
import { Challenge } from "@/app/invitation/RSVP";
import { submit } from "@/app/invitation/submit";
import { Phone } from "@/app/forms";
import { group, mask } from "@/lib/model";
import { answers, arrivals, beachSlug } from "@/lib/beach";
import { art, when, type Party } from "./details";
import { Sparkles } from "./Art";
import s from "./birthday.module.css";
const schema = group.extend(answers.shape);
type Data = ReturnType<typeof schema.parse>;
type Receipt = { code: string; url?: string };
const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
async function saveImage(e: Party, info: Data, code: string) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1833;
  const ctx = c.getContext("2d")!;
  const [base, logo, glass] = await Promise.all(
    ["ingresso-base", "monograma-ec", "tacas-confirmacao"].map(async (name) => {
      const img = new Image();
      img.src = art(name);
      await img.decode();
      return img;
    }),
  );
  await document.fonts.ready;
  ctx.drawImage(base, 0, 0, c.width, c.height);
  ctx.drawImage(logo, 330, 110, 420, 194);
  ctx.textAlign = "center";
  function line(str: string, y: number, size: number, serif = false) {
    ctx.fillStyle = serif ? "#fff8e4" : "#efd08f";
    ctx.font =
      "600 " +
      size +
      "px " +
      (serif ? '"Cormorant Garamond"' : '"Montserrat Variable"');
    ctx.fillText(str, 540, y, 930);
  }
  line("TRÊS BRINDES À BEIRA-MAR", 419, 45);
  line("Eremilson & Carlos", 538, 91, true);
  ctx.drawImage(glass, 340, 586, 400, 400);
  const words = info.names[0].split(" ");
  let rows = [""];
  ctx.font = '600 65px "Cormorant Garamond"';
  for (const word of words) {
    const str = (rows.at(-1) + " " + word).trim();
    if (ctx.measureText(str).width > 904 && rows.at(-1)) rows.push(word);
    else rows[rows.length - 1] = str;
  }
  rows.forEach((str, i) =>
    line(
      str,
      1060 + (i - (rows.length - 1) / 2) * Math.min(70, 186 / rows.length),
      Math.min(65, 185 / rows.length),
      true,
    ),
  );
  line(
    info.names.length + (info.names.length === 1 ? " PESSOA" : " PESSOAS"),
    1230,
    40,
  );
  const { date, hour } = when(e.starts_at);
  line(date + " • " + hour, 1450, 53, true);
  line("Porto das Dunas · Aquiraz, CE", 1532, 44, true);
  line("CÓDIGO DE CONFIRMAÇÃO", 1640, 25);
  line(code, 1708, 32);
  const a = document.createElement("a");
  a.download = "ingresso-" + beachSlug + ".png";
  a.href = c.toDataURL("image/png");
  a.click();
}
export default function Response({
  e,
  preview,
  panel,
}: {
  e: Party;
  preview: boolean;
  panel: RefObject<HTMLDialogElement | null>;
}) {
  const [count, setCount] = useState(1),
    [review, setReview] = useState<Data>(),
    [receipt, setReceipt] = useState<Receipt>(),
    [error, warn] = useState(""),
    [busy, setBusy] = useState(false),
    [attempt, retry] = useState(0);
  const lock = useRef(false),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (panel.current?.open) {
      panel.current.scrollTop = 0;
      heading.current?.focus();
    }
  }, [review, receipt, panel]);
  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (lock.current) return;
    const f = new FormData(ev.currentTarget);
    warn("");
    if (!review) {
      const result = schema.safeParse({
        ...Object.fromEntries(f),
        tel: f.get("phone"),
        names: f.getAll("guest"),
        request_key: crypto.randomUUID(),
      });
      if (!result.success) {
        const [key, i] = result.error.issues[0].path;
        warn(
          key === "tel"
            ? "Confira o WhatsApp com DDD."
            : "Revise os nomes e a previsão de chegada.",
        );
        ev.currentTarget
          .querySelectorAll<HTMLInputElement>(
            key === "tel" ? "[name=phone]" : "[name=guest]",
          )
          [Number(i) || 0]?.focus();
        return;
      }
      setReview(result.data);
      return;
    }
    if (preview) {
      setReceipt({ code: "PRÉVIA • SEM VALIDADE" });
      return;
    }
    const token = String(f.get("cf-turnstile-response") || "");
    if (!token && process.env.NEXT_PUBLIC_RSVP_BOTID !== "1")
      return warn(
        key
          ? "Conclua a verificação de segurança."
          : "Confirmação indisponível. Consulte os responsáveis.",
      );
    lock.current = true;
    setBusy(true);
    try {
      const result = await submit({
        ...review,
        token,
        id: e.id,
        slug: beachSlug,
        manual: false,
        website: f.get("website"),
      });
      if ("error" in result) warn(result.error);
      else setReceipt(result);
    } catch {
      warn("Falha de conexão. Tente novamente com os mesmos dados.");
    } finally {
      lock.current = false;
      setBusy(false);
      retry((v) => v + 1);
    }
  }
  return (
    <dialog
      ref={panel}
      className={s.modal}
      aria-labelledby="titulo-rsvp"
      onCancel={(ev) => {
        if (busy) ev.preventDefault();
      }}
    >
      <button
        className="close"
        aria-label="Fechar"
        disabled={busy}
        onClick={() => panel.current?.close()}
      >
        <X />
      </button>
      <h2 id="titulo-rsvp" ref={heading} tabIndex={-1}>
        {receipt
          ? preview
            ? "Prévia do ingresso"
            : "Presença confirmada!"
          : review
            ? "Revise seus dados"
            : "Confirmar presença"}
      </h2>
      {preview && (
        <p className={s.demo}>
          Prévia sem gravação. Nenhuma confirmação será enviada.
        </p>
      )}
      {receipt && review ? (
        <div className={s.receipt} role="status">
          <div>
            <img src={art("tacas-confirmacao")} alt="" />
            <Sparkles />
            <Check />
          </div>
          <p>
            {review.names[0]}, estamos muito felizes em celebrar esse momento
            com você.
          </p>
          <p>Nos encontramos no dia 27 de março!</p>
          <strong>
            {review.names.length}{" "}
            {review.names.length === 1 ? "pessoa" : "pessoas"}
          </strong>
          <small>{receipt.code}</small>
          <button
            className={s.gold}
            onClick={() =>
              saveImage(e, review, receipt.code).catch(() =>
                warn("Não foi possível gerar a imagem. Tente novamente."),
              )
            }
          >
            <Download />
            Salvar ingresso
          </button>
          {receipt.url && (
            <a
              href={receipt.url}
              target="_blank"
              rel="noreferrer"
              className={s.outline}
            >
              <MessageCircle />
              Enviar ao WhatsApp
            </a>
          )}
        </div>
      ) : (
        <form method="post" onSubmit={send}>
          <input type="hidden" name="website" defaultValue="" />
          <fieldset hidden={!!review} disabled={!!review}>
            <label>
              Nome completo
              <input
                name="guest"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
              />
            </label>
            <Phone label="Número de WhatsApp" />
            <label>
              Total de pessoas, incluindo você
              <select
                value={count}
                onChange={(ev) => setCount(Number(ev.target.value))}
              >
                {Array.from({ length: e.per_group }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            {Array.from({ length: count - 1 }, (_, i) => (
              <label key={i}>
                Nome do acompanhante {i + 1}
                <input
                  name="guest"
                  autoComplete="off"
                  required
                  minLength={2}
                  maxLength={120}
                />
              </label>
            ))}
            <fieldset>
              <legend>Horário previsto de chegada</legend>
              {Object.entries(arrivals).map(([k, v]) => (
                <label key={k} className={s.radio}>
                  <input type="radio" name="arrival" value={k} required />
                  {v}
                </label>
              ))}
            </fieldset>
            <label>
              Qual você acha que será a surpresa do terceiro brinde? (opcional)
              <textarea rows={2} name="guess" maxLength={400} />
            </label>
            <small>
              Os responsáveis pelo evento usarão os dados para organizar a lista
              de convidados.
            </small>
          </fieldset>
          {review && (
            <div className={s.review}>
              <strong>{review.names[0]}</strong>
              <p>{mask(review.tel)}</p>
              <p>Total de pessoas · {review.names.length}</p>
              {review.names.slice(1).map((n, i) => (
                <p key={i}>
                  Acompanhante {i + 1} · {n}
                </p>
              ))}
              <p>{arrivals[review.arrival]}</p>
              {review.guess && <p>Palpite · {review.guess}</p>}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  warn("");
                  setReview(undefined);
                }}
              >
                Editar dados
              </button>
              {!preview && key && <Challenge attempt={attempt} />}
            </div>
          )}
          <button className={s.gold} disabled={busy}>
            {busy
              ? "Confirmando…"
              : review
                ? preview
                  ? "Simular confirmação"
                  : "Confirmar minha presença"
                : "Revisar dados"}
            <ArrowRight />
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
