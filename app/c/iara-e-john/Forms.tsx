"use client";
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type FormEvent,
} from "react";
import {
  Check,
  X,
  ArrowLeft,
  HandCoins,
  Copy,
  Gift as Box,
  ExternalLink,
  Clock3,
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
  giftImage,
  storeMethod,
  slug,
  categories,
  gifts,
  formatPrice,
  methods,
  type Method,
  type Gift,
  type Settings,
} from "./details";
import { send, endpoint } from "./request";
import s from "./style.module.css";

function Guest({ initial }: { initial?: string }) {
  return (
    <label>
      Nome completo
      <input
        autoComplete="name"
        defaultValue={initial}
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
export function Response({
  settings,
  registry,
}: {
  settings: Settings;
  registry: Registry;
}) {
  const form = useRef<HTMLFormElement>(null);
  const prompt = useRef<HTMLDialogElement>(null);
  const [invitedGuest, invite] = useState("");
  const [attendance, set] = useState(true),
    [extra, count] = useState(0),
    [error, warn] = useState(""),
    [url, success] = useState(""),
    [busy, lock] = useState(false),
    [attempt, retry] = useState(0);
  const request = useRef("");
  async function answer(formElement: HTMLFormElement, reviewed = false) {
    if (settings.preview)
      return warn("A confirmação estará disponível no convite publicado.");
    const data = new FormData(formElement);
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
    if (attendance && !reviewed && !registry.choice) {
      invite(parsed.data.names[0]);
      prompt.current?.showModal();
      return;
    }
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
    <>
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          void answer(e.currentTarget);
        }}
        onChange={() => (request.current = "")}
      >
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
      <dialog
        ref={prompt}
        className={s.question}
        aria-label="Presente de casamento"
        onClose={() => invite("")}
      >
        <button
          type="button"
          className="close"
          aria-label="Fechar e voltar ao formulário"
          onClick={() => prompt.current?.close()}
        >
          <X />
        </button>
        {invitedGuest && (
          <GiftQuestion
            registry={registry}
            guest={invitedGuest}
            proceed={() => {
              prompt.current?.close();
              if (form.current) void answer(form.current, true);
            }}
          />
        )}
      </dialog>
    </>
  );
}

function GiftQuestion({
  registry,
  guest,
  proceed,
}: {
  registry: Registry;
  guest: string;
  proceed: () => void;
}) {
  const [screen, show] = useState<"ask" | "list" | "pix" | Gift>("ask");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, [screen]);
  return (
    <>
      {screen !== "ask" &&
        !(typeof screen === "object" && registry.choice === screen.id) && (
          <button
            className={s.back}
            onClick={() => show(typeof screen === "object" ? "list" : "ask")}
          >
            <ArrowLeft size={17} />
            Voltar
          </button>
        )}
      <h2 ref={heading} tabIndex={-1} id="gift-question">
        {screen === "ask"
          ? "Gostaria de nos presentear?"
          : screen === "list"
            ? "Lista de presentes"
            : screen === "pix"
              ? "Presente via Pix"
              : screen.title}
      </h2>
      {screen === "ask" && (
        <>
          <p>
            Sua presença é o nosso maior presente. Se quiser, escolha um item da
            lista ou contribua via Pix.
          </p>
          <div className={s.options}>
            <button className={s.action} onClick={() => show("list")}>
              <Box size={19} />
              Escolher presente
            </button>
            <button className={s.ghost} onClick={() => show("pix")}>
              <HandCoins size={19} />
              Presentear via Pix
            </button>
            <button className={s.skipGift} onClick={proceed}>
              Confirmar sem presente
            </button>
          </div>
        </>
      )}
      {screen === "list" && <Presents registry={registry} pick={show} />}
      {screen === "pix" && (
        <>
          <Pix
            pixLink={registry.pixLink}
            onIntent={() => registry.choose("pix")}
            compact
          />
          <button
            className={s.action}
            onClick={() => {
              registry.choose("pix");
              proceed();
            }}
          >
            Confirmar presença
          </button>
        </>
      )}
      {typeof screen === "object" && (
        <Reservation
          key={screen.id}
          gift={screen}
          registry={registry}
          initial={guest}
          proceed={proceed}
        />
      )}
    </>
  );
}

function ProductPhoto({ gift }: { gift: Gift }) {
  const image = giftImage(gift);
  return image ? (
    <img
      className={s.giftPhoto}
      src={image}
      alt={gift.title}
      aria-hidden="true"
      width={560}
      height={448}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <Box size={52} aria-hidden />
  );
}

function Reservation({
  gift,
  registry,
  initial,
  proceed,
}: {
  gift: Gift;
  registry: Registry;
  initial?: string;
  proceed?: () => void;
}) {
  const { reload, choose, preview } = registry;
  const [method, select] = useState<Method | "">("");
  const [error, warn] = useState("");
  const [busy, lock] = useState(false);
  const [done, finish] = useState(false);
  const pending = useRef(false);
  const current = registry.items.find((item) => item.id === gift.id);
  const changed =
    current &&
    (current.price !== gift.price ||
      current.url !== gift.url ||
      current.title !== gift.title);
  const productMethod = storeMethod(gift.url);
  const marketplace = productMethod === "Mercado Livre";
  const available = current?.state === "disponível";
  async function report(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current || !method) return;
    if (preview) return warn("Informe seu presente no convite publicado.");
    const who = String(new FormData(e.currentTarget).get("guest")).trim();
    if (!name.safeParse(who).success) return warn("Confira seu nome completo.");
    lock(true);
    pending.current = true;
    warn("");
    try {
      await send({ op: "report", id: gift.id, guest: who, method });
      choose(gift.id);
      finish(true);
    } catch (err) {
      warn(message(err));
    } finally {
      lock(false);
      pending.current = false;
      void reload();
    }
  }
  return (
    <div data-presentes className={s.giftDetails}>
      <ProductPhoto gift={gift} />
      {gift.price && (
        <p className={s.reference}>
          Valor de referência <strong>{formatPrice(gift.price)}</strong>
        </p>
      )}
      {done ? (
        <p role="status">
          <Check size={22} /> Obrigado pelo carinho! Os noivos vão conferir seu
          presente antes de confirmar.
        </p>
      ) : changed ? (
        <p role="status">
          Os noivos atualizaram este item. Volte à lista para conferir os novos
          dados.
        </p>
      ) : !available ? (
        <p role="status">
          Este item já tem um registro. Se você já pagou, fale com os noivos
          para verificarem. Não faça um novo pagamento.
        </p>
      ) : (
        <>
          <div className={s.giftOptions}>
            <section>
              <p>
                Prefere contribuir com o valor deste presente? Envie um Pix
                diretamente aos noivos.
              </p>
              <a
                className={s.action}
                href={registry.pixLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => select("Pix")}
              >
                <HandCoins size={18} /> Presentear via Pix
              </a>
              <small>
                Confira o valor antes de enviar. O link não comprova o
                pagamento.
              </small>
            </section>
            {gift.url && (
              <section>
                <p>
                  {marketplace
                    ? "Compre este presente diretamente pelo Mercado Livre e presenteie os noivos."
                    : "Compre este presente diretamente na loja e presenteie os noivos."}
                </p>
                <a
                  className={s.ghost}
                  href={gift.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => select(productMethod)}
                >
                  {marketplace ? "Comprar no Mercado Livre" : "Comprar na loja"}{" "}
                  <ExternalLink size={16} />
                </a>
                <small>
                  Confira o modelo, o preço e a disponibilidade no anúncio.
                </small>
              </section>
            )}
          </div>
          <form className={s.report} onSubmit={report}>
            <h3>Já presenteou os noivos?</h3>
            <Guest initial={initial} />
            <label>
              Como você presenteou?
              <select
                name="method"
                required
                value={method}
                onChange={(e) => select(e.target.value as Method)}
              >
                <option value="">Selecione uma opção</option>
                {methods
                  .filter(
                    (m) => m === "Pix" || (gift.url && m === productMethod),
                  )
                  .map((m) => (
                    <option key={m}>{m}</option>
                  ))}
              </select>
            </label>
            <button className={s.action} disabled={busy} type="submit">
              {busy ? "Enviando…" : "Informar que já presenteei"}
            </button>
            <small>
              Os noivos vão conferir o pagamento ou a compra antes de aprovar.
            </small>
          </form>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {proceed && (
        <button className={s.ghost} onClick={proceed} disabled={busy}>
          Confirmar presença
        </button>
      )}
    </div>
  );
}

function Pix({
  pixLink,
  onIntent,
  compact = false,
}: {
  pixLink: string;
  onIntent: () => void;
  compact?: boolean;
}) {
  const [copied, set] = useState("");
  return (
    <div className={s.pix}>
      {!compact && <h3>Presente via Pix</h3>}
      <p>
        Contribua com qualquer valor usando a chave <strong>{pix}</strong>
      </p>
      <button
        className={s.ghost}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pix);
            onIntent();
            set("Chave copiada");
          } catch {
            set("Selecione a chave acima para copiar.");
          }
        }}
      >
        {copied === "Chave copiada" ? <Check /> : <Copy />}
        {copied || "Copiar chave Pix"}
      </button>
      <a
        className={s.action}
        onClick={onIntent}
        href={pixLink}
        target="_blank"
        rel="noreferrer"
      >
        Presentear via Pix
      </a>
    </div>
  );
}
export function useRegistry(preview?: boolean) {
  const [items, set] = useState<Gift[]>(preview ? gifts : []),
    [pixLink, setPixLink] = useState(payment),
    [choice, setChoice] = useState<number | "pix" | null>(null),
    [error, warn] = useState(""),
    [loading, wait] = useState(!preview);

  // The tab only remembers the choice. Names and reservations stay on the server.
  const choose = useCallback((value: number | "pix" | null) => {
    setChoice(value);
    try {
      if (value === null) sessionStorage.removeItem(slug + ":presente");
      else sessionStorage.setItem(slug + ":presente", String(value));
    } catch {
      /* Browsers with storage disabled still keep the choice while the invitation is open. */
    }
  }, []);
  const version = useRef(0);
  const reload = useCallback(async () => {
    if (preview) return;
    const request = ++version.current;
    try {
      const response = await fetch(endpoint + "?catalog=1", {
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      const {
        items: rows,
        payment: currentLink,
      }: { items: Gift[]; payment: string } = await response.json();
      if (request !== version.current) return;
      set(rows);
      setPixLink(currentLink);
      let saved: string | null = null;
      try {
        saved = sessionStorage.getItem(slug + ":presente");
      } catch {}
      if (saved === "pix") setChoice("pix");
      else if (saved) {
        const id = Number(saved);
        if (
          !Number.isSafeInteger(id) ||
          id <= 0 ||
          rows.some((g) => g.id === id && g.state === "disponível")
        )
          choose(null);
        else setChoice(id);
      }
      warn("");
    } catch {
      if (request === version.current)
        warn("Não foi possível atualizar a lista.");
    } finally {
      if (request === version.current) wait(false);
    }
  }, [choose, preview]);
  useEffect(() => {
    if (preview) return;
    void reload();
    const refresh = () => {
      if (!document.hidden) void reload();
    };
    const timer = window.setInterval(() => {
      const area = document
        .getElementById("presentes")
        ?.getBoundingClientRect();
      if (
        (area && area.bottom > 0 && area.top < innerHeight) ||
        document.querySelector("dialog[open] [data-presentes]")
      )
        refresh();
    }, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [preview, reload]);

  return { items, loading, error, reload, choice, choose, preview, pixLink };
}
type Registry = ReturnType<typeof useRegistry>;
export function Presents({
  registry,
  pick,
}: {
  registry: Registry;
  pick?: (gift: Gift) => void;
}) {
  const { items, loading, error, reload, choose } = registry;
  const [category, show] = useState(-1);
  const [order, sort] = useState("list");
  const visible = items.filter(
    (g) => category === -1 || g.category === category,
  );
  if (order !== "list")
    visible.sort((a, b) => {
      if (!a.price || !b.price) return Number(!!b.price) - Number(!!a.price);
      return order === "low" ? a.price - b.price : b.price - a.price;
    });
  return (
    <>
      <div data-presentes className={s.controlsGifts}>
        <div
          className={s.filters}
          role="group"
          aria-label="Categoria de presente"
        >
          {["Todos", ...categories].map((c, i) => (
            <button
              type="button"
              key={c}
              aria-pressed={category === i - 1}
              onClick={() => show(i - 1)}
            >
              {c}
            </button>
          ))}
        </div>
        <select
          aria-label="Ordenar presentes"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="list">Ordem da lista</option>
          <option value="low">Menor preço</option>
          <option value="high">Maior preço</option>
        </select>
      </div>
      <p className={s.priceNote}>
        Os preços são de referência e podem variar no Mercado Livre e nas outras
        lojas.
      </p>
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
        {visible.map((g) => {
          const pending = g.state === "reservado";
          const card = (
            <>
              <ProductPhoto gift={g} />
              <span className={s.productTitle}>{g.title}</span>
              {g.price && (
                <span className={s.price}>{formatPrice(g.price)}</span>
              )}
              {pending ? (
                <span className={s.pending}>
                  <Clock3 size={15} /> Aguardando aprovação
                </span>
              ) : (
                <span className={s.cta}>Presentear os noivos</span>
              )}
            </>
          );
          return (
            <article key={g.id}>
              {pending && <div className={s.card}>{card}</div>}
              {pick ? (
                !pending && (
                  <button
                    type="button"
                    className={s.card}
                    onClick={() => pick(g)}
                  >
                    {card}
                  </button>
                )
              ) : (
                <Modal
                  title={g.title}
                  hideTrigger={pending}
                  button={card}
                  triggerClass={s.card}
                >
                  <Reservation gift={g} registry={registry} />
                </Modal>
              )}
            </article>
          );
        })}
      </div>
      {!pick && (
        <Pix pixLink={registry.pixLink} onIntent={() => choose("pix")} />
      )}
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
