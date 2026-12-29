import test from "node:test";
import assert from "node:assert/strict";
import { payload } from "../app/c/jamyle/pix";
import { settings } from "../app/c/jamyle/settings";

test("Jamyle inicia sem Pix, música ou presentes publicados", () => {
  const config = settings.parse({});
  assert.equal(config.pix, null);
  assert.equal(config.music, null);
  assert.deepEqual(config.gifts, []);
  assert.equal(config.gallery.length, 5);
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
