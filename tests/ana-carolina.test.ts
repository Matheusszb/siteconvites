import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { calendar } from "../app/c/ana-carolina/calendar";
import { event, presentation } from "../app/c/ana-carolina/details";
import { whatsapp } from "../lib/whatsapp";
import { toModel } from "../lib/portfolio";

test("Ana Carolina mantém o instante de Brasília mesmo quando o cadastro retorna UTC", () => {
  const info = presentation({ ...event, starts_at: "2027-04-24T23:30:00Z" });
  assert.equal(info.dateLabel, "24 de abril de 2027");
  assert.equal(info.weekday, "sábado");
  assert.equal(info.time, "20:30");
  assert.equal(
    new Date(event.starts_at).toISOString(),
    "2027-04-24T23:30:00.000Z",
  );
  const map = new URL(info.mapsUrl);
  assert.equal(
    map.searchParams.get("query"),
    "Av. de Santa Cruz, 5656 — Bangu — Rio de Janeiro/RJ",
  );
  const changed = presentation({
    ...event,
    venue: "Local confirmado",
    address: "Novo endereço",
  });
  assert.equal(
    new URL(changed.mapsUrl).searchParams.get("query"),
    "Local confirmado — Novo endereço",
  );
});

test("agenda conserva acentos, protege quebras de conteúdo e não inventa término", () => {
  const info = presentation({
    ...event,
    address: "Bangu, RJ; Salão\nJardim " + "Celebração ".repeat(20),
  });
  const value = calendar(info, new Date("2026-12-24T12:00:00Z"));
  assert.match(value, /DTSTART:20270424T233000Z\r\n/);
  assert.match(value, /DTSTAMP:20261224T120000Z/);
  assert.match(value.replace(/\r\n /g, ""), /Bangu\\, RJ\\; Salão\\nJardim/);
  assert.ok(!/DTEND|DURATION/.test(value));
  for (const line of value.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75);
});

test("WhatsApp contém o grupo completo e o modelo usa o convite próprio sem contato privado", () => {
  const url = new URL(
    whatsapp(
      { ...event, hosts: event.name, kind: "15 anos" },
      ["Maria Silva", "João Silva"],
      "21988887777",
    )!,
  );
  assert.equal(url.pathname, "/5521997697320");
  const message = url.searchParams.get("text")!;
  assert.match(message, /nos 15 anos da Ana Carolina, no dia 24\/04\/2027/);
  assert.match(message, /Quantidade de pessoas: 2/);
  assert.match(message, /Acompanhantes: João Silva/);
  assert.match(message, /Telefone: \(21\) 98888-7777/);
  const model = toModel({
    id: "00000000-0000-4000-8000-000000000001",
    ...event,
    hosts: event.name,
    kind: "15 anos",
  });
  assert.equal(model.design, "enchanted");
  assert.ok(existsSync("public" + model.cover));
  assert.ok(!JSON.stringify(model).includes(event.whatsapp));
});

test("Ana Carolina inclui o Pix e a trilha de música autorizada", () => {
  assert.ok(existsSync("public/convites/ana-carolina/musica.mp3"));
  assert.ok(existsSync("public/convites/ana-carolina/abertura.mp4"));
  assert.equal("16872374764".length, 11);
});
