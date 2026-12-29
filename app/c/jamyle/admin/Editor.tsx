"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, useTransition } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  settings,
  initialPhotos,
  asset,
  slug,
  type Settings,
} from "../settings";
import { prepare, saveSettings } from "./actions";

type Gift = Settings["gifts"][number];
type Draft = Omit<Gift, "price"> & { price: string };
async function upload(file: File) {
  if (!file.size || file.size > 15 * 1024 * 1024)
    throw Error("Use arquivos de até 15 MB.");
  const signed = await prepare(file.type);
  if (!signed) throw Error("Use JPG, PNG, WebP ou MP3.");
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  const bucket = db.storage.from(slug);
  const { error } = await bucket.uploadToSignedUrl(
    signed.path,
    signed.token,
    file,
    { contentType: file.type },
  );
  if (error) throw Error("Falha no envio. Confira a conexão e o formato.");
  return {
    key: signed.path,
    url: bucket.getPublicUrl(signed.path).data.publicUrl,
  };
}
export default function Editor({
  id,
  initial,
  urls,
}: {
  id: string;
  initial: Settings;
  urls: Settings;
}) {
  const [gallery, photos] = useState(initial.gallery);
  const [music, song] = useState(initial.music);
  const [images, update] = useState<Record<string, string>>(() =>
    Object.fromEntries([
      ...initialPhotos.map((key) => [key, asset(key)]),
      ...initial.gallery.map((key, i) => [key, urls.gallery[i]]),
      ...initial.gifts.map((g, i) => [g.image, urls.gifts[i].image]),
      ...(initial.music ? [[initial.music, urls.music]] : []),
    ]),
  );
  const [gifts, list] = useState<Draft[]>(
    initial.gifts.map((g) => ({ ...g, price: String(g.price) })),
  );
  const [pix, enable] = useState(!!initial.pix);
  const [notice, report] = useState("");
  const [busy, start] = useTransition();
  function change(index: number, patch: Partial<Draft>) {
    list((items) =>
      items.map((g, i) => (i === index ? { ...g, ...patch } : g)),
    );
  }
  function picker(label: string, done: (key: string) => void, audio = false) {
    return (
      <label>
        {label}
        <input
          type="file"
          accept={audio ? "audio/mpeg" : "image/jpeg,image/png,image/webp"}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (!file) return;
            if (
              audio
                ? file.type !== "audio/mpeg"
                : !["image/jpeg", "image/webp", "image/png"].includes(file.type)
            ) {
              report("Use MP3 para o som e JPG, PNG ou WebP para fotos.");
              return;
            }
            report("");
            start(async () => {
              try {
                const { key, url } = await upload(file);
                update((prev) => ({ ...prev, [key]: url }));
                done(key);
              } catch (err) {
                report(
                  err instanceof Error
                    ? err.message
                    : "Erro ao enviar arquivo.",
                );
              }
            });
          }}
        />
      </label>
    );
  }
  return (
    <form
      className="stack"
      onChange={() => report("")}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const parsed = settings.safeParse({
          gallery,
          music,
          gifts: gifts.map((g) => ({ ...g, price: Number(g.price) })),
          pix: pix ? Object.fromEntries(data) : null,
        });
        if (!parsed.success) {
          const path = parsed.error.issues[0].path;
          report(
            path[0] === "pix"
              ? "Confira chave, recebedor e cidade do Pix. Use +55 e DDD para telefone."
              : "Confira nome, valor, foto e link HTTPS do presente " +
                  (Number(path[1]) + 1) +
                  ".",
          );
          return;
        }
        start(async () => {
          try {
            report(
              (await saveSettings(id, parsed.data)) || "Configurações salvas.",
            );
          } catch {
            report("Falha ao salvar. Confira sua sessão e tente novamente.");
          }
        });
      }}
    >
      <fieldset disabled={busy} className="stack">
        <section className="box stack">
          <h2>Galeria</h2>
          <p>
            A primeira foto será a capa da galeria e o retrato principal. Use
            imagens e músicas autorizadas de até 15 MB por arquivo.
          </p>
          <div className="flex flex-wrap gap-4">
            {gallery.map((key, i) => (
              <div key={key} className="grid gap-2">
                <img
                  width={122}
                  className="h-28 object-cover"
                  src={images[key]}
                  alt={"Foto " + (i + 1)}
                />
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      photos([key, ...gallery.filter((v) => v !== key)])
                    }
                  >
                    Usar na capa
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => photos(gallery.filter((v) => v !== key))}
                >
                  Remover foto {i + 1}
                </button>
              </div>
            ))}
          </div>
          {gallery.length < 30 &&
            picker("Adicionar foto", (key) => photos([...gallery, key]))}
          <button
            type="button"
            className="btn light"
            onClick={() => photos(initialPhotos)}
          >
            Restaurar galeria inicial
          </button>
        </section>
        <section className="box stack">
          <h2>Música</h2>
          {music && (
            <>
              <audio controls preload="none" src={images[music]} />
              <button type="button" onClick={() => song(null)}>
                Retirar música
              </button>
            </>
          )}
          {picker("Enviar MP3 autorizado", song, true)}
        </section>
        <section className="box stack">
          <h2>Presentes</h2>
          {gifts.map((g, i) => (
            <fieldset key={i} className="stack border-b pb-6">
              <legend>Presente {i + 1}</legend>
              <label>
                Nome
                <input
                  required
                  value={g.name}
                  onChange={(e) => change(i, { name: e.target.value })}
                />
              </label>
              <label>
                Valor em reais
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={g.price}
                  onChange={(e) => change(i, { price: e.target.value })}
                />
              </label>
              <label>
                Link de compra (opcional)
                <input
                  type="url"
                  value={g.link}
                  onChange={(e) => change(i, { link: e.target.value })}
                />
              </label>
              {g.image && (
                <img src={images[g.image]} width={110} alt={g.name} />
              )}
              {picker("Foto do presente", (image) => change(i, { image }))}
              <button
                className="btn danger"
                type="button"
                onClick={() => list(gifts.filter((_, n) => n !== i))}
              >
                Remover presente
              </button>
            </fieldset>
          ))}
          {gifts.length < 40 && (
            <button
              type="button"
              className="btn light"
              onClick={() =>
                list([...gifts, { name: "", image: "", price: "", link: "" }])
              }
            >
              Adicionar presente
            </button>
          )}
        </section>
        <section className="box stack">
          <h2>Pix</h2>
          <label>
            <input
              type="checkbox"
              checked={pix}
              onChange={(e) => enable(e.target.checked)}
            />{" "}
            Mostrar Pix
          </label>
          <fieldset className="stack" disabled={!pix} hidden={!pix}>
            <p>
              Preencha recebedor e cidade para ativar o QR Code. Com apenas a
              chave, os convidados podem copiá-la.
            </p>
            <label>
              Chave Pix (telefone com +55 ou documento sem pontuação)
              <input name="key" required defaultValue={initial.pix?.key} />
            </label>
            <label>
              Recebedor
              <input
                name="receiver"
                maxLength={25}
                defaultValue={initial.pix?.receiver}
              />
            </label>
            <label>
              Cidade
              <input
                name="city"
                maxLength={15}
                defaultValue={initial.pix?.city}
              />
            </label>
          </fieldset>
        </section>
      </fieldset>
      <div className="box sticky bottom-0">
        <p role="status">{busy ? "Aguarde…" : notice}</p>
        <button className="btn" disabled={busy}>
          Salvar configurações
        </button>
      </div>
    </form>
  );
}
