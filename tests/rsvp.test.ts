import test from "node:test";
import assert from "node:assert/strict";
import { publicRequestKey } from "../lib/rsvp-key";
import { celebrationStyle } from "../app/invitation/celebration";
import { group, mask, phone } from "../lib/model";

test("dois convidados usam o mesmo contato nacional, com ou sem prefixo", () => {
  const request_key = crypto.randomUUID();
  for (const raw of [
    "32988887777",
    "032988887777",
    "+55 (32) 98888-7777",
    "5532988887777",
  ]) {
    assert.equal(phone.parse(raw), "32988887777");
    assert.equal(mask(raw), "(32) 98888-7777");
    let typed = "";
    for (const digit of raw.replace(/[^\d+]/g, "")) typed = mask(typed + digit);
    const result = group.parse({
      names: ["Ana Luísa", "José\u00a0Silva"],
      tel: typed,
      request_key,
    });
    assert.deepEqual(result.names, ["Ana Luísa", "José Silva"]);
    assert.equal(result.tel, "32988887777");
  }
  assert.equal(mask("55987654321"), "(55) 98765-4321");
  assert.equal(mask("+55 55 3333-4444"), "(55) 3333-4444");
  for (const input of [
    "329888877771",
    "+1 3298888777",
    "3298888",
    "00988887777",
  ])
    assert(!phone.safeParse(mask(input)).success);
});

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
