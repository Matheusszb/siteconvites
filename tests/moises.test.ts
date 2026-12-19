import test from "node:test";
import assert from "node:assert/strict";
import { whatsapp } from "../lib/whatsapp";
import { event } from "../convites/aniversariomoises/config";

test("WhatsApp de Moisés usa o destino e os acompanhantes deste evento", () => {
  const result = whatsapp(
    {
      slug: event.slug,
      whatsapp: event.whatsapp,
      kind: "Aniversário",
      hosts: event.name,
      starts_at: event.date,
    },
    ["Convidado Teste", "José Alves"],
    "35998553654",
  );
  assert(result);
  assert(result.startsWith("https://wa.me/5535998553654?text="));
  const message = decodeURIComponent(result.split("?text=")[1]);
  assert.match(message, /Olá, Moisés!.*22 anos\./s);
  assert.match(message, /Nome: Convidado Teste/);
  assert.match(message, /Quantidade de pessoas: 2/);
  assert.match(message, /Acompanhantes: José Alves/);
});
