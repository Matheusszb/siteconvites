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
  if (!WHATSAPP_RESPONSAVEL)
    assert.equal(confirmationUrl(WHATSAPP_RESPONSAVEL), null);
});

test("o vídeo completo, seu primeiro quadro e os cinco elementos são servidos localmente", () => {
  for (const path of [
    VIDEO_SRC,
    VIDEO_FIRST_FRAME,
    ...["fundo", "laco", "baloes", "flores", "carro"].map(art),
  ])
    assert.ok(existsSync("public" + path), path);
});
