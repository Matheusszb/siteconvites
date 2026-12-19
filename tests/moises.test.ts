import test from "node:test";
import assert from "node:assert/strict";
import { whatsapp } from "../lib/whatsapp";
import { event } from "../convites/aniversariomoises/config";
import { presentation } from "../app/c/aniversariomoises/presentation";
import { calendar } from "../app/c/aniversariomoises/calendar";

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

test("horário e endereço do painel aparecem no fuso de Brasília sem mapa duplicado", () => {
  const info = presentation({
    starts_at: "2027-02-14T02:30:00Z",
    deadline: "2027-02-01T15:00:00Z",
    venue: "Associação – Bairro Penha",
    address: "Associação – Bairro Penha",
  });
  assert.equal(info.date, "2027-02-13");
  assert.equal(info.time, "23h30");
  assert.equal(info.address, "");
  assert.equal(info.mapsUrl, "");
  assert.equal(info.deadlineLabel, "1 de fevereiro de 2027");
});

test("agenda preserva o horário real e escapa o endereço sem inventar duração", () => {
  const info = presentation({
    starts_at: "2027-02-13T19:00:00-03:00",
    deadline: "2027-02-01T15:00:00Z",
    venue: "Associação",
    address: "Rua Exemplo, 10; Bairro Penha",
  });
  assert.match(info.mapsUrl, /^https:\/\/www.google.com\/maps\/search\//);
  const file = calendar(info);
  assert.match(file, /DTSTART:20270213T220000Z/);
  assert.match(
    file,
    /LOCATION:Associação\\, Rua Exemplo\\, 10\\; Bairro Penha/,
  );
  assert(!file.includes("DTEND"));
  assert.match(
    calendar({ ...info, startsAt: undefined }),
    /DTSTART;VALUE=DATE:20270213/,
  );
});
