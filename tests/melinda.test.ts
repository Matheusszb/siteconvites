import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  confirmationUrl,
  WHATSAPP_MESSAGE,
  WHATSAPP_RESPONSAVEL,
  VIDEO_SRC,
  VIDEO_FIRST_FRAME,
  art,
  MAPS_URL,
  PORTRAIT_SRC,
} from "../app/c/melinda/details";

test("Melinda só gera uma conversa para um telefone brasileiro completo, sem enviar ou registrar presença", () => {
  for (const input of [
    "",
    "11987654321",
    "+5511987654321",
    "https://outro.example",
    "55119876",
    "5500987654321",
  ])
    assert.equal(confirmationUrl(input), null);
  // Número fictício somente para verificar o formato; não integra a configuração.
  const url = confirmationUrl("5511987654321")!;
  assert.equal(
    url,
    `https://wa.me/5511987654321?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`,
  );
  assert.equal(
    new URL(url).searchParams.get("text"),
    "Olá! 💖 Confirmo minha presença na festa de 4 anos da Melinda! 🎀",
  );
  const configured = confirmationUrl(WHATSAPP_RESPONSAVEL);
  assert.ok(configured);
  assert.equal(new URL(configured).pathname, "/5547988479921");
});

test("o vídeo completo, seu primeiro quadro e os cinco elementos são servidos localmente", () => {
  for (const path of [
    VIDEO_SRC,
    VIDEO_FIRST_FRAME,
    PORTRAIT_SRC,
    ...["fundo", "laco", "baloes", "flores", "carro"].map(art),
  ])
    assert.ok(existsSync("public" + path), path);
});

test("mapa preserva o Place ID exato fornecido para o Dream Magic", () => {
  const url = new URL(MAPS_URL);
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.pathname, "/maps/search/");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(
    url.searchParams.get("query_place_id"),
    "ChIJcT3TWJqv2JQRfWLwCGECQ-o",
  );
  assert.equal(url.searchParams.get("query"), "Dream Magic Itapema SC");
});
