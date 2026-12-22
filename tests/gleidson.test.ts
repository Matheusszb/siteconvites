import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { wedding, gifts, maps } from "../app/c/gleidson-e-irene/details";
import { weddingAnswers, weddingWhatsApp } from "../lib/wedding-response";

function fields(code: string) {
  const out = new Map<string, string>();
  for (let i = 0; i < code.length;) {
    const key = code.slice(i, i + 2),
      length = Number(code.slice(i + 2, i + 4));
    assert.ok(Number.isInteger(length) && length > 0);
    out.set(key, code.slice(i + 4, i + 4 + length));
    i += 4 + length;
  }
  return out;
}

test("casamento usa 29/12 às 16h em Teresina e mapas dos endereços fornecidos", () => {
  assert.equal(
    new Date(wedding.startsAt).toISOString(),
    "2026-12-29T19:00:00.000Z",
  );
  assert.equal(
    new Date(wedding.startsAt).toLocaleTimeString("pt-BR", {
      timeZone: wedding.timezone,
      hour: "2-digit",
      minute: "2-digit",
    }),
    "16:00",
  );
  assert.equal(
    new URL(
      maps(wedding.ceremony.venue, wedding.ceremony.address),
    ).searchParams.get("query"),
    `${wedding.ceremony.venue}, ${wedding.ceremony.address}`,
  );
});

test("Pix usa os valores e destinatário dos QR originais sem recompressão", () => {
  const originals = [
    "qr code bronze.jpeg",
    "qrcodeprata.jpeg",
    "qrcoed ouro.jpeg",
  ];
  for (const [i, gift] of gifts.entries()) {
    const data = fields(gift.code);
    assert.equal(data.get("59"), wedding.recipient);
    assert.equal(data.get("60"), "TERESINA");
    assert.equal(data.get("54"), ["75.00", "100.00", "125.00"][i]);
    assert.deepEqual(
      readFileSync(`public/convites/${wedding.slug}/pix-${gift.id}.jpg`),
      readFileSync(`convites/Gleidson & Irene/imagens/${originals[i]}`),
    );
  }
});

test("resposta valida ausência e limite de mensagem; WhatsApp inclui todos os dados sem enviar", () => {
  assert.ok(
    weddingAnswers.safeParse({ attendance: false, message: "Um abraço!" })
      .success,
  );
  assert.ok(!weddingAnswers.safeParse({ attendance: "yes" }).success);
  assert.ok(
    !weddingAnswers.safeParse({ attendance: true, message: "a".repeat(1001) })
      .success,
  );
  const url = new URL(
    weddingWhatsApp(
      ["Ana Silva", "João Silva"],
      true,
      "Felicidades & amor!",
      "recibo-123",
      "86988887777",
    ),
  );
  assert.equal(url.pathname, "/5586995678819");
  const message = url.searchParams.get("text")!;
  assert.match(message, /Total de pessoas: 2/);
  assert.match(message, /Contato: 86988887777/);
  assert.match(message, /Acompanhantes: João Silva/);
  assert.match(message, /Felicidades & amor!/);
  assert.match(message, /recibo-123/);
  const absent = new URL(
    weddingWhatsApp(["Ana"], false, "", "id"),
  ).searchParams.get("text")!;
  assert.match(absent, /não poderei comparecer/);
  assert.ok(!absent.includes("Total de pessoas"));
});
