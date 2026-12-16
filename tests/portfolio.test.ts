import test from "node:test";
import assert from "node:assert/strict";
import {
  galleryStatuses,
  modelPath,
  sampleInfo,
  toModel,
} from "../lib/portfolio";
import { proof } from "../app/c/valeria-e-thiago/details";

const wedding = {
  ...proof,
  id: crypto.randomUUID(),
  kind: "Casamento",
  hosts: "Valéria & Thiago",
  whatsapp: "5511999999999",
};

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
  assert.deepEqual(galleryStatuses, ["draft", "active"]);
});
test("o calendário e a localização de exemplo independem do evento original", () => {
  const now = new Date("2028-12-31T23:55:00Z");
  const info = sampleInfo(now);
  assert(Date.parse(info.starts_at) > Date.parse(info.deadline));
  assert(Date.parse(info.deadline) > now.getTime());
  assert.notEqual(info.venue, wedding.venue);
  assert.notEqual(info.address, wedding.address);
});
