import test from "node:test";
import assert from "node:assert/strict";
import {
  accessLabel,
  contactEmail,
  loginAddress,
  userAddress,
  newPassword,
} from "../lib/client-login";
test("cadastro e login usam o mesmo identificador sem diferenciar maiúsculas", () => {
  const address = userAddress.parse(" Valeria-Thiago_27 ");
  assert.equal(accessLabel(address), "valeria-thiago_27");
  assert.equal(loginAddress.parse("VALERIA-THIAGO_27"), address);
  assert(!contactEmail.safeParse(address).success);
  assert(!loginAddress.safeParse(address).success);
  for (const bad of [
    "",
    "a",
    "João Silva",
    "name@example.com",
    "a.b",
    "__user",
    "a".repeat(33),
  ])
    assert(!userAddress.safeParse(bad).success);
});
test("mantém acesso por e-mail e valida novas senhas", () => {
  const email = "cliente@example.com";
  assert.equal(loginAddress.parse(email), email);
  assert.equal(accessLabel(email), email);
  assert(!newPassword.safeParse("curta").success);
  assert(!newPassword.safeParse(" ".repeat(15)).success);
  assert(newPassword.safeParse(crypto.randomUUID()).success);
});
