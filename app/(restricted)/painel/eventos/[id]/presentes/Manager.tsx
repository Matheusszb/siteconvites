"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  PenLine,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { GiftArt } from "@/app/c/felipe-e-mirella/GiftArt";
import {
  photoUrl,
  type Change,
  type Listing,
  type GiftItem,
} from "@/app/c/felipe-e-mirella/catalog";
import { price, slug } from "@/app/c/felipe-e-mirella/details";
import { saveGift } from "./actions";
import s from "./panel.module.css";

type Editor =
  | { mode: "edit" | "delete"; gift: GiftItem; position: number }
  | { mode: "create" };
type Notify = { message: string; error?: boolean };

function Artwork({
  item,
  preview,
  reset = false,
}: {
  item?: GiftItem;
  preview?: string;
  reset?: boolean;
}) {
  return (
    <div className={s.art}>
      <GiftArt
        size={112}
        gift={{
          src: preview || (!reset && item ? photoUrl(item.photo) : null),
          icon: item?.icon ?? null,
        }}
      />
    </div>
  );
}

async function compress(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 12582912
  )
    throw Error("Use uma foto JPG, PNG ou WebP de até 12 MB.");
  const photo = await createImageBitmap(file).catch(() => null);
  if (!photo) throw Error("Não foi possível ler a foto. Escolha outra imagem.");
  try {
    const ratio = Math.min(1, 960 / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * ratio));
    canvas.height = Math.max(1, Math.round(photo.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw Error("Não foi possível preparar a foto.");
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const encode = (type: string) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.87));
    let blob = await encode("image/webp");
    if (blob?.type !== "image/webp") blob = await encode("image/jpeg");
    if (
      !blob ||
      !["image/webp", "image/jpeg"].includes(blob.type) ||
      blob.size > 850000
    )
      throw Error(
        "Não foi possível otimizar a imagem. Tente outra foto ou navegador.",
      );
    return blob;
  } finally {
    photo.close();
  }
}
function PhotoInput({
  item,
  disable,
  error,
  choose,
}: {
  item?: GiftItem;
  choose: (photo: Blob | null) => void;
  disable: (busy: boolean) => void;
  error: (msg: string) => void;
}) {
  const [preview, show] = useState("");
  const [reset, resetPhoto] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  return (
    <div className={s.upload}>
      <Artwork item={item} preview={preview} reset={reset} />
      <div>
        <button
          type="button"
          className="btn light"
          onClick={() => input.current?.click()}
        >
          <ImagePlus />
          {item?.photo || preview ? "Trocar foto" : "Enviar foto"}
        </button>
        <input
          ref={input}
          hidden
          type="file"
          accept="image/jpeg,image/webp,image/png"
          onChange={async (ev) => {
            const file = ev.currentTarget.files?.[0];
            if (!file) return;
            ev.currentTarget.value = "";
            disable(true);
            error("");
            try {
              const blob = await compress(file);
              show(URL.createObjectURL(blob));
              choose(blob);
              resetPhoto(false);
            } catch (e) {
              error(e instanceof Error ? e.message : "Foto inválida.");
            } finally {
              disable(false);
            }
          }}
        />
        {preview || (item?.photo && item?.icon && !reset) ? (
          <button
            className={s.textAction}
            type="button"
            onClick={() => {
              resetPhoto(!preview);
              show("");
              choose(null);
              error("");
            }}
          >
            {preview ? "Desfazer troca" : "Restaurar ícone"}
          </button>
        ) : (
          <small>JPG, PNG ou WebP · até 12 MB</small>
        )}
      </div>
      <input type="hidden" name="reset" value={reset ? "yes" : "no"} />
    </div>
  );
}

const normalize = (v: string) =>
  v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const currency = (v: string) =>
  Number(
    v.includes(",")
      ? v.replaceAll(".", "").replace(",", ".")
      : v.replace(/\.(?=\d{3}$)/, ""),
  );
export default function Manager({
  initial,
  eventId,
}: {
  initial: Listing;
  eventId: string;
}) {
  const [list, setList] = useState(initial);
  const [search, find] = useState("");
  const [filter, filterBy] = useState("todos");
  const [notice, report] = useState<Notify>();
  const [busy, wait] = useState(false);
  const [encoding, prepare] = useState(false);
  const [editor, edit] = useState<Editor>();
  const dialog = useRef<HTMLDialogElement>(null);
  const upload = useRef<Blob | null>(null);
  const locked = useRef(false);
  const visible = list.items.filter((i) => i.visible).length;
  const matches = list.items
    .map((gift, index) => ({ gift, index }))
    .filter(
      ({ gift }) =>
        (filter === "todos" || gift.visible === (filter === "visiveis")) &&
        normalize(gift.name + " " + gift.description).includes(
          normalize(search.trim()),
        ),
    );
  useEffect(() => {
    if (editor) dialog.current?.showModal();
  }, [editor]);
  function open(item: Editor) {
    upload.current = null;
    report(undefined);
    edit(item);
  }
  function fail(message: string) {
    report(message ? { message, error: true } : undefined);
  }
  async function run(action: Change, success: string, file?: Blob) {
    if (locked.current) return;
    locked.current = true;
    wait(true);
    report(undefined);
    const form = new FormData();
    if (file)
      form.set(
        "photo",
        file,
        file.type === "image/webp" ? "presente.webp" : "presente.jpg",
      );
    try {
      const result = await saveGift(eventId, list.revision, action, form);
      if (result.error) return fail(result.error);
      if (!result.list) return fail("Não foi possível confirmar a alteração.");
      setList(result.list);
      if (action.op === "save") {
        find("");
        filterBy("todos");
      }
      report({ message: success });
      dialog.current?.close();
      if (typeof BroadcastChannel === "function") {
        const channel = new BroadcastChannel(slug + "-presentes");
        channel.postMessage("atualizado");
        channel.close();
      }
    } catch {
      fail(
        "Não foi possível confirmar a alteração. Confira sua conexão e recarregue a página.",
      );
    } finally {
      locked.current = false;
      wait(false);
    }
  }
  const current = editor && editor.mode !== "create" ? editor.gift : undefined;
  const status = notice && (
    <div
      role={notice.error ? "alert" : "status"}
      className={notice.error ? s.error : s.success}
    >
      {!notice.error && <Check />}
      {notice.message}
    </div>
  );
  const saving = busy || encoding;
  return (
    <section className={s.panel}>
      <div className={s.top}>
        <div>
          <h1>Gerenciar presentes</h1>
          <p>
            {list.items.length} presentes · {visible} visíveis ·{" "}
            {list.items.length - visible} ocultos
          </p>
        </div>
        <div className="actions">
          <a
            className="btn light"
            target="_blank"
            href={"/c/" + slug + "#presentes"}
            rel="noreferrer"
          >
            Ver convite
            <ExternalLink />
          </a>
          <button
            className="btn"
            disabled={saving}
            onClick={() => open({ mode: "create" })}
          >
            <Plus />
            Novo presente
          </button>
        </div>
      </div>
      <div className={s.filters}>
        <label>
          <Search />
          <input
            type="search"
            placeholder="Buscar presente"
            aria-label="Buscar presente"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
        </label>
        <select
          aria-label="Visibilidade"
          value={filter}
          onChange={(e) => filterBy(e.target.value)}
        >
          <option value="todos">Todos os presentes</option>
          <option value="visiveis">Visíveis no convite</option>
          <option value="ocultos">Ocultos</option>
        </select>
      </div>
      {!editor && status}
      <ol className={s.list} aria-busy={busy}>
        {matches.map(({ gift: g, index: i }) => {
          const move = (to: number) =>
            run({ id: g.id, op: "move", to }, "Ordem atualizada.");
          return (
            <li key={g.id} className={s.item} data-visible={g.visible}>
              <div className={s.order}>
                <button
                  disabled={saving || !i}
                  aria-label={"Subir: " + g.name}
                  title="Subir"
                  onClick={() => move(i - 1)}
                >
                  <ArrowUp />
                </button>
                <span>{i + 1}</span>
                <button
                  disabled={saving || i === list.items.length - 1}
                  aria-label={"Descer: " + g.name}
                  title="Descer"
                  onClick={() => move(i + 1)}
                >
                  <ArrowDown />
                </button>
              </div>
              <Artwork item={g} />
              <div className={s.title}>
                <h2>{g.name}</h2>
                <p>{g.description}</p>
              </div>
              <strong>{price.format(g.value)}</strong>
              <div className={s.buttons}>
                <button
                  disabled={saving}
                  aria-label={(g.visible ? "Ocultar: " : "Reativar: ") + g.name}
                  title={
                    g.visible ? "Ocultar do convite" : "Reativar no convite"
                  }
                  onClick={() =>
                    run(
                      { op: "toggle", id: g.id },
                      g.visible ? "Presente ocultado." : "Presente reativado.",
                    )
                  }
                >
                  {g.visible ? <Eye /> : <EyeOff />}
                  {g.visible ? "Visível" : "Oculto"}
                </button>
                <button
                  disabled={saving}
                  aria-label={"Editar: " + g.name}
                  onClick={() => open({ mode: "edit", gift: g, position: i })}
                >
                  <PenLine />
                  Editar
                </button>
                <button
                  disabled={saving}
                  className={s.remove}
                  title="Excluir"
                  aria-label={"Excluir: " + g.name}
                  onClick={() => open({ mode: "delete", gift: g, position: i })}
                >
                  <Trash2 />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {!matches.length && (
        <p className="box">
          {list.items.length
            ? "Nenhum presente encontrado com esse filtro."
            : "Cadastre o primeiro presente dos noivos."}
        </p>
      )}
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-labelledby="fm-edit-title"
        onCancel={(e) => {
          if (saving) e.preventDefault();
        }}
        onClose={() => {
          edit(undefined);
          if (notice?.error) report(undefined);
        }}
      >
        {editor && (
          <>
            <div className={s.head}>
              <h2 id="fm-edit-title">
                {editor.mode === "delete"
                  ? "Excluir presente?"
                  : current
                    ? "Editar presente"
                    : "Novo presente"}
              </h2>
              <button
                aria-label="Fechar"
                disabled={saving}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            {editor.mode === "delete" ? (
              <>
                <p>
                  O presente <b>{editor.gift.name}</b> será excluído da lista.
                  Esta ação não pode ser desfeita.
                </p>
                {status}
                <div className={s.controls}>
                  <button
                    className="btn light"
                    disabled={saving}
                    onClick={() => dialog.current?.close()}
                  >
                    Cancelar
                  </button>
                  <button
                    className="btn danger"
                    disabled={saving}
                    onClick={() =>
                      run(
                        { op: "delete", id: editor.gift.id },
                        "Presente excluído.",
                      )
                    }
                  >
                    Excluir presente
                  </button>
                </div>
              </>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (saving) return;
                  const form = new FormData(e.currentTarget);
                  const price = String(form.get("amount")).trim();
                  await run(
                    {
                      op: "save",
                      id: current?.id ?? null,
                      name: String(form.get("title")),
                      description: String(form.get("desc")),
                      value: currency(price),
                      to: Number(form.get("position")) - 1,
                      resetPhoto: form.get("reset") === "yes",
                      visible: form.has("visible"),
                    },
                    current ? "Alterações salvas." : "Presente adicionado.",
                    upload.current ?? undefined,
                  );
                }}
              >
                <fieldset disabled={saving} className={s.fields}>
                  <PhotoInput
                    item={current}
                    choose={(photo) => {
                      upload.current = photo;
                    }}
                    disable={prepare}
                    error={fail}
                  />
                  <label>
                    Nome do presente
                    <input
                      name="title"
                      required
                      maxLength={100}
                      defaultValue={current?.name}
                    />
                  </label>
                  <label>
                    Descrição
                    <textarea
                      name="desc"
                      rows={3}
                      required
                      maxLength={240}
                      defaultValue={current?.description}
                    />
                  </label>
                  <div className={s.pair}>
                    <label>
                      Valor (R$)
                      <input
                        inputMode="decimal"
                        name="amount"
                        placeholder="0,00"
                        pattern={String.raw`[0-9]{1,6}([.,][0-9]{1,2})?|[0-9]{1,3}\.[0-9]{3}(,[0-9]{1,2})?`}
                        maxLength={10}
                        required
                        defaultValue={current?.value
                          .toFixed(2)
                          .replace(".", ",")}
                      />
                    </label>
                    <label>
                      Posição na lista
                      <input
                        type="number"
                        min={1}
                        max={list.items.length + (current ? 0 : 1)}
                        name="position"
                        required
                        defaultValue={
                          editor.mode === "create"
                            ? list.items.length + 1
                            : editor.position + 1
                        }
                      />
                    </label>
                  </div>
                  <label className="check">
                    <input
                      type="checkbox"
                      name="visible"
                      defaultChecked={current?.visible ?? true}
                    />
                    Exibir no convite
                  </label>
                </fieldset>
                {status}
                <div className={s.controls}>
                  <button
                    type="button"
                    className="btn light"
                    disabled={saving}
                    onClick={() => dialog.current?.close()}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn" disabled={saving}>
                    {saving && <LoaderCircle className="animate-spin" />}
                    {encoding
                      ? "Preparando foto…"
                      : busy
                        ? "Salvando…"
                        : "Salvar presente"}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
