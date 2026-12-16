import test from "node:test";
import assert from "node:assert/strict";
import { publicRequestKey } from "../lib/rsvp-key";
import { celebrationStyle } from "../app/invitation/celebration";
import { group } from "../lib/model";

test("reenvio público usa a mesma chave por evento, nomes e telefone", () => {
  const id = crypto.randomUUID();
  const tel = "11988887777";
  const names = ["Ana Cláudia", "Luís"];
  const key = publicRequestKey(id, names, tel);
  assert(group.safeParse({ names, tel, request_key: key }).success);
  assert.equal(publicRequestKey(id, [...names], tel), key);
  assert.equal(
    publicRequestKey(id, ["ANA  CLÁUDIA", "Luís".normalize("NFD")], tel),
    key,
  );
  assert.notEqual(publicRequestKey(crypto.randomUUID(), names, tel), key);
  assert.notEqual(publicRequestKey(id, names, "11999998888"), key);
  assert.notEqual(publicRequestKey(id, ["Outra pessoa"], tel), key);
});

test("celebração acompanha o tipo de evento cadastrado", () => {
  assert.equal(celebrationStyle("Casamento"), "wedding");
  assert.equal(celebrationStyle("Aniversário infantil"), "kids");
  assert.equal(celebrationStyle("Festa das crianças"), "kids");
  assert.equal(celebrationStyle("Festa de 15 anos"), "debutante");
  assert.equal(celebrationStyle("Quinze anos"), "debutante");
  assert.equal(celebrationStyle("Debutante"), "debutante");
  assert.equal(celebrationStyle("Formatura"), "classic");
});
