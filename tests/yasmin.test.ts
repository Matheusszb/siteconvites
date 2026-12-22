import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { event, presentation } from "../app/c/yasmin/details";
import { calendar } from "../app/c/yasmin/calendar";
import { toModel, modelPath, sampleInfo } from "../lib/portfolio";
import { whatsapp } from "../lib/whatsapp";
import artwork from "../app/c/yasmin/artwork.json";

test("Yasmym usa a data, o prazo e o lugar do briefing no fuso de Brasília", () => {
  const info = presentation();
  assert.equal(event.name, "Yasmym");
  assert.equal(info.dateLabel, "20 de fevereiro de 2027");
  assert.equal(info.weekday, "sábado");
  assert.equal(info.time, "19h");
  assert.equal(info.deadlineLabel, "10 de fevereiro de 2027");
  assert.equal(info.mapsUrl, event.mapsUrl);
  const map = new URL(info.mapsEmbedUrl);
  assert.equal(map.searchParams.get("q"), "-5.4514018,-47.7161608");
  assert.equal(map.searchParams.get("output"), "embed");
  assert.equal(info.venue, "Fazenda São Raimundo");
  assert.equal(info.address, "Casa da aniversariante");
  assert.equal(
    new Date(info.deadline).toISOString(),
    "2027-02-11T02:59:59.000Z",
  );
  const saved = presentation({
    starts_at: "2027-02-21T00:30:00Z",
    deadline: event.deadline,
    venue: "Salão confirmado",
    address: "Endereço informado",
  });
  assert.equal(saved.time, "21:30");
  assert.equal(saved.dateLabel, info.dateLabel);
  assert.equal(saved.venue, "Salão confirmado");
  assert.equal(saved.mapsUrl, event.mapsUrl); // Preserva o ponto fornecido, sem geocodificar o endereço.
  assert.equal(saved.mapsEmbedUrl, info.mapsEmbedUrl);
});

test("agenda exporta horário exato, acentos, escaping e linhas RFC 5545 sem duração inventada", () => {
  const info = presentation({
    ...event,
    venue: "Fazenda, São; Raimundo",
    address: "Casa\nJardim",
  });
  const value = calendar(info, new Date("2026-12-22T12:00:00Z"));
  const unfolded = value.replace(/\r\n /g, "");
  assert.match(value, /DTSTART:20270220T220000Z\r\n/);
  assert.match(value, /DTSTAMP:20261222T120000Z/);
  assert.ok(
    unfolded.includes("LOCATION:Fazenda\\, São\\; Raimundo — Casa\\nJardim"),
  );
  assert.ok(unfolded.includes("SUMMARY:Yasmym — 15 anos"));
  assert.ok(
    unfolded.includes(
      "DESCRIPTION:Um sonho\\, uma história\\, um momento inesquecível.",
    ),
  );
  assert.ok(!value.includes("DTEND"));
  assert.ok(!value.includes("DURATION"));
  for (const line of value.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75, line);
  const long = calendar({ ...info, venue: "São Raimundo ".repeat(20) });
  for (const line of long.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75, line);
});

test("todas as 17 artes fornecidas estão otimizadas e o modelo usa a identidade própria sem contato", () => {
  assert.equal(Object.keys(artwork).length, 17);
  for (const [name, [width, height]] of Object.entries(artwork)) {
    assert.ok(existsSync(`public/convites/yasmin/${name}.webp`), name);
    assert.ok(width > 0 && height > 0);
  }
  const row = {
    id: crypto.randomUUID(),
    slug: event.slug,
    hosts: event.name,
    kind: "15 anos",
  };
  const item = toModel(row);
  assert.equal(item.design, "royal");
  assert.equal(item.path, modelPath(row.id));
  assert.equal(item.cover, "/convites/yasmin/modelo.webp");
  assert.equal(item.video, event.video);
  for (const file of [
    event.video,
    event.music,
    "/convites/yasmin/primeiro-quadro.webp",
  ])
    assert.ok(existsSync("public" + file), file);
  assert.ok(!JSON.stringify(item).includes(event.whatsapp));
  assert.ok(existsSync("public/convites/yasmin/compartilhamento.jpg"));
  assert.notEqual(presentation(sampleInfo()).venue, event.venue);
});

test("WhatsApp usa o responsável informado e todos os nomes, sem enviar a mensagem", () => {
  const url = new URL(
    whatsapp(
      { ...event, kind: "15 anos", hosts: event.name },
      ["Ana Silva", "Beatriz Silva"],
      "11988887777",
    )!,
  );
  assert.equal(url.pathname, "/5599992057855");
  assert.match(url.searchParams.get("text")!, /Yasmym/);
  assert.match(url.searchParams.get("text")!, /2 pessoas/);
  assert.match(url.searchParams.get("text")!, /Beatriz Silva/);
});
