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

test("login distingue falhas sem expor detalhes do provedor", async (t) => {
  const { loginFailure } = await import("../lib/login-failure");
  const logs: unknown[][] = [];
  t.mock.method(console, "warn", (...args: unknown[]) => logs.push(args));
  const invalid = {
    status: 400,
    code: "invalid_credentials",
    message: "private",
  };
  assert.match(loginFailure("auth", invalid).error, /senha incorret/);
  assert.match(loginFailure("auth", invalid, true).error, /espaços/);
  assert.match(loginFailure("auth", { status: 0 }).error, /conexão/);
  assert.match(loginFailure("auth", { status: 429 }).error, /tentativas/);
  assert.match(loginFailure("auth", { status: 503 }).error, /indisponível/);
  assert.match(loginFailure("profile").error, /indisponível/);
  assert.doesNotMatch(JSON.stringify(logs), /private|invalid_credentials/);
});
