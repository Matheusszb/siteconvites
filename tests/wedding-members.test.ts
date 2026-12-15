import test from "node:test";
import assert from "node:assert/strict";
import { weddingMembers } from "../lib/wedding-members";
const profile = (id: string, name: string, active = true) => ({
  id,
  name,
  email: id + "@example.invalid",
  phone: null,
  active,
});
test("responsáveis inequívocos, ativos e sem ampliar acesso a outros clientes", () => {
  const v = profile("v", "Valéria Souza"),
    t = profile("t", "Thiago Silva"),
    x = profile("x", "Outra Cliente");
  assert.deepEqual(weddingMembers([v, t, x]), ["v", "t"]);
  assert.deepEqual(
    weddingMembers([v, t, profile("second", "Thiago Ramos")]),
    [],
  );
  assert.deepEqual(
    weddingMembers([v, profile("t", "Thiago Silva", false)]),
    [],
  );
  assert.deepEqual(weddingMembers([profile("both", "Valéria e Tiago"), x]), [
    "both",
  ]);
  assert.deepEqual(
    weddingMembers([
      profile("account", "Cliente"),
      { ...x, id: "combined", email: "valeriaethiago@login.mtsarts.invalid" },
    ]),
    ["combined"],
  );
});
