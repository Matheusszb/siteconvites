import test from "node:test";
import assert from "node:assert/strict";
import {
  beachSample,
  romanticSample,
  goldSample,
  modelPath,
  sampleInfo,
  toModel,
} from "../lib/portfolio";
import { existsSync } from "node:fs";
import { proof } from "../app/c/valeria-e-thiago/details";
import { wedding as burgundyWedding } from "../app/c/gleidson-e-irene/details";
import { wedding as ivoryWedding } from "../app/c/lucilia-e-pedro-henrique/details";

const wedding = {
  ...proof,
  id: crypto.randomUUID(),
  kind: "Casamento",
  hosts: "Valéria & Thiago",
  whatsapp: "5511999999999",
};

test("Gleidson e Irene seleciona o convite completo e a abertura original do envelope", () => {
  const row = {
    ...wedding,
    slug: burgundyWedding.slug,
    hosts: burgundyWedding.couple,
  };
  const item = toModel(row);
  assert.equal(item.design, "burgundy");
  assert.equal(item.hosts, burgundyWedding.couple);
  assert.equal(item.path, modelPath(row.id));
  assert.equal(item.cover, "/convites/gleidson-e-irene/modelo.webp");
  assert.equal(item.video, burgundyWedding.opening.video);
  for (const path of [item.cover, item.video])
    assert.ok(existsSync("public" + path), path);
});

test("Lucília e Pedro Henrique usam a prévia completa com capa própria e link permanente", () => {
  const row = {
    ...wedding,
    slug: ivoryWedding.slug,
    hosts: ivoryWedding.couple,
  };
  const item = toModel(row);
  assert.equal(item.design, "ivory");
  assert.equal(item.path, modelPath(row.id));
  assert.equal(item.hosts, ivoryWedding.couple);
  assert.equal(item.cover, ivoryWedding.share.thumbnail);
  assert.equal(item.shareRevision, ivoryWedding.share.revision);
  assert.ok(existsSync("public" + item.cover));
  assert.equal(item.video, ivoryWedding.opening.video);
  assert.ok(existsSync("public" + item.video));
});

test("o catálogo recebe somente nomes, tipo, link e mídia de demonstração", () => {
  const item = toModel(wedding);
  const data = JSON.stringify(item);
  assert.equal(item.hosts, wedding.hosts);
  assert.equal(item.kind, wedding.kind);
  assert.equal(item.video, "/modelos/oliva/abertura.mp4");
  for (const privateValue of [
    wedding.id,
    wedding.whatsapp,
    wedding.starts_at,
    wedding.deadline,
    wedding.venue,
    wedding.address,
    "/c/",
    "compartilhamento.jpg",
    "/convites/valeria-e-thiago/abertura.mp4",
  ]) {
    assert.ok(!data.includes(privateValue), privateValue);
  }
});
test("cadastro sem pasta própria também tem modelo e link estável", () => {
  const item = toModel({ ...wedding, slug: "outra-festa" });
  assert.equal(item.path, modelPath(wedding.id));
  assert.equal(item.video, undefined);
  assert.equal(item.olive, false);
  assert.notEqual(item.path, modelPath(crypto.randomUUID()));
});

test("os modelos romântico e dourado reutilizam a mídia e a identidade originais", () => {
  for (const [slug, design, cover] of [
    ["ana-laura-e-joao-victor", "romantic", "modelo.webp"],
    ["aniversariomoises", "gold", "portas-fechadas.webp"],
  ]) {
    const row = { ...wedding, slug };
    const item = toModel(row);
    assert.equal(item.design, design);
    assert.equal(item.path, modelPath(row.id));
    assert.equal(item.cover, `/convites/${slug}/${cover}`);
    assert.equal(item.video, `/convites/${slug}/abertura.mp4`);
    for (const path of [item.cover, item.video])
      assert.ok(existsSync("public" + path));
  }
});

test("os novos modelos usam datas e mapas ilustrativos sem contatos dos anfitriões", () => {
  const now = new Date("2026-12-19T12:00:00Z");
  const romantic = romanticSample(now);
  const gold = goldSample(now);
  assert.equal(romantic.starts_at, gold.startsAt);
  assert.equal(romantic.starts_at, "2028-09-23T16:00:00-03:00");
  assert.deepEqual(romantic.reception, {
    venue: romantic.venue,
    address: romantic.address,
  });
  const map = new URL(gold.mapsUrl);
  assert.equal(map.searchParams.get("query"), gold.venue + ", " + gold.address);
  assert.ok(Date.parse(gold.deadline) > now.getTime());
  const data = JSON.stringify([romantic, gold]);
  for (const value of [
    "Chácara Alegria",
    "Bairro Penha",
    "5535998553654",
    "casar.com",
    "2027-03-06",
    "2027-02-13",
  ]) {
    assert.ok(!data.includes(value), value);
  }
});

test("Melinda mantém seu link e usa a capa e a abertura do convite original", () => {
  const row = {
    ...wedding,
    slug: "melinda",
    hosts: "Melinda",
    kind: "Aniversário",
  };
  const item = toModel(row);
  assert.equal(item.design, "melinda");
  assert.equal(item.path, modelPath(row.id));
  assert.equal(item.cover, "/convites/melinda/modelo.webp");
  assert.equal(item.video, "/convites/melinda/abertura.mp4");
  assert.equal(item.hosts, "Melinda");
  for (const path of [item.cover, item.video])
    assert.ok(existsSync("public" + path), path);
});
test("o modelo de três brindes mantém o link e usa apenas dados de demonstração", () => {
  const row = {
    ...wedding,
    slug: "eremilson-e-carlos",
    hosts: "Eremilson & Carlos",
    kind: "Dados particulares",
  };
  const item = toModel(row);
  const sample = beachSample(new Date("2026-12-17"));
  assert.equal(item.path, modelPath(row.id));
  assert.equal(item.hosts, "Elisa & Caio");
  assert.equal(sample.sample, true);
  assert.equal(sample.accepting, false);
  assert.equal(sample.id, "");
  assert.equal(item.video, sample.films[0].src);
  assert.equal(sample.films.length, 5);
  assert.equal(sample.portraits.length, 3);
  assert.equal(sample.starts_at, "2028-09-23T16:00:00-03:00");
  const data = JSON.stringify([item, sample]);
  for (const value of [
    row.id,
    row.whatsapp,
    row.kind,
    "eremilson",
    "carlos",
    "botella",
    "2027-03-27",
    "aquiraz",
    "via local",
    "porto das dunas",
    "-3.851714",
    "-38.391689",
    "airbnb",
    "/convites/",
  ]) {
    assert.ok(!data.toLowerCase().includes(value.toLowerCase()), value);
  }
  for (const path of [
    item.cover,
    sample.music,
    ...sample.portraits,
    ...sample.films.flatMap((f) => [f.src, f.poster]),
  ]) {
    assert.ok(
      path?.startsWith("/modelos/brindes/") && existsSync("public" + path),
      path,
    );
  }
});
test("o calendário e a localização de exemplo independem do evento original", () => {
  const now = new Date("2028-12-31T23:55:00Z");
  const info = sampleInfo(now);
  assert(Date.parse(info.starts_at) > Date.parse(info.deadline));
  assert(Date.parse(info.deadline) > now.getTime());
  assert.notEqual(info.venue, wedding.venue);
  assert.notEqual(info.address, wedding.address);
});
