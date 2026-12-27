import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { canonicalModelPath } from "../lib/model-links";
import { proxy } from "../proxy";
import { invitationSharePath, revisedSharePath } from "../lib/invitation-share";

test("novos compartilhamentos de Lucília usam a revisão da capa sem alterar os outros convites", () => {
  assert.equal(
    invitationSharePath("lucilia-e-pedro-henrique"),
    "/c/lucilia-e-pedro-henrique?v=casal-2",
  );
  assert.equal(invitationSharePath("nina"), "/c/nina?v=15anos");
  assert.equal(invitationSharePath("yasmin"), "/c/yasmin");
  assert.equal(
    revisedSharePath("/modelos/07f9ef1b857baab3", "casal-2"),
    "/modelos/07f9ef1b857baab3?v=casal-2",
  );
  assert.equal(revisedSharePath("/modelos"), "/modelos");
});

const path = "/modelos/a40a870ec2c31569";

test("links copiados com espaços invisíveis voltam ao caminho canônico", () => {
  for (const value of [
    path + "%20",
    path + "%C2%A0",
    path + "%E2%80%8B",
    path.toUpperCase().replace("/MODELOS/", "/modelos/"),
    "/modelos/%E2%80%8B%20a40a870ec2c31569%20%E2%81%A0",
  ]) {
    assert.equal(canonicalModelPath(value), path, value);
  }
  assert.equal(canonicalModelPath(path), null);
});

test("a correção não aceita chaves incompletas, caracteres internos ou outros caminhos", () => {
  for (const value of [
    "/modelos",
    "/c/a40a870ec2c31569%C2%A0",
    path.slice(0, -1),
    path + "f",
    path + "/extra",
    "/modelos/a40a870e%E2%80%8Bc2c31569",
    path + "%2F",
    path + "%25C2%25A0",
    path + "%ZZ",
    "//example.com",
  ]) {
    assert.equal(canonicalModelPath(value), null, value);
  }
});

test("o redirecionamento preserva parâmetros do Instagram e o acesso público", async () => {
  const request = new NextRequest(
    "https://mtsconvites.vercel.app" +
      path +
      "%C2%A0?fbclid=sample&igsh=sample",
  );
  const response = await proxy(request);
  assert.equal(response.status, 307);
  assert.equal(
    response.headers.get("location"),
    "https://mtsconvites.vercel.app" + path + "?fbclid=sample&igsh=sample",
  );
  const clean = await proxy(
    new NextRequest("https://mtsconvites.vercel.app" + path),
  );
  assert.equal(clean.headers.get("location"), null);
  assert.equal(clean.headers.get("x-middleware-next"), "1");
  assert.equal(clean.headers.get("cache-control"), "private, no-store");
});
