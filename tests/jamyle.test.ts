import test from "node:test";
import assert from "node:assert/strict";
import { payload } from "../app/c/jamyle/pix";
import { ageInput } from "../lib/model";
import { settings } from "../app/c/jamyle/settings";
import { invitationEntries } from "../lib/admin-invitations";
import { invitationSharePath } from "../lib/invitation-share";
import type { EventRow } from "../lib/model";
import robots from "../app/robots";

test("Jamyle tem uma capa no painel e permite a leitura da prévia pelo WhatsApp", () => {
  const event = { slug: "jamyle", title: "Jamyle" } as EventRow;
  const card = invitationEntries([event]).find((item) => item.event === event);
  assert.equal(card?.design.cover, "/convites/jamyle/modelo.webp");
  const path = invitationSharePath(event.slug);
  assert.equal(path, "/c/jamyle?v=letreiro-15");
  const rules = robots().rules;
  assert(Array.isArray(rules));
  const rule = rules.find((r) => r.userAgent.includes("WhatsApp"));
  assert(rule?.allow?.includes(path + "$"));
});

test("Jamyle oferece cópia da chave e permite ocultar o Pix", () => {
  const config = settings.parse({});
  assert.equal(config.pix?.key, "21964792364");
  assert.equal(settings.parse({ pix: null }).pix, null);
  assert.equal(config.music, null);
  assert.deepEqual(config.gifts, []);
  assert.deepEqual(config.gallery, ["foto2", "foto5"]);
});
test("Idade aceita zero e recusa campo vazio, negativos, frações e expoentes", () => {
  for (const value of ["0", "1", "15", "89"])
    assert.equal(ageInput.parse(value), Number(value));
  for (const value of ["", " ", "-1", "1.5", "2,1", "1e2", "abc", null])
    assert(!ageInput.safeParse(value).success);
});
test("Pix estático sem valor fixo, com campos EMV e CRC16", () => {
  const pix = { key: "teste@example.org", receiver: "Téste", city: "Rio" };
  assert.equal(
    payload(pix),
    "00020126390014br.gov.bcb.pix0117teste@example.org5204000053039865802BR5905TESTE6003RIO62070503***63041F5F",
  );
  assert.equal(settings.safeParse({ pix: { ...pix, key: "" } }).success, false);
});
test("Bloqueia links inseguros e caminhos fora da galeria", () => {
  const gift = {
    name: "Exemplo",
    image: "foto1",
    price: 50,
    link: "https://example.org/",
  };
  assert.equal(settings.safeParse({ gifts: [gift] }).success, true);
  assert.equal(
    settings.safeParse({ gifts: [{ ...gift, link: "javascript:void(0)" }] })
      .success,
    false,
  );
  assert.equal(settings.safeParse({ gallery: ["../foto1"] }).success, false);
});
