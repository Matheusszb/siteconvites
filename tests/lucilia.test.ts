import test from "node:test";
import assert from "node:assert/strict";
import {
  wedding,
  directions,
  routeBetween,
  photos,
} from "../app/c/lucilia-e-pedro-henrique/details";
import { luciliaResponse } from "../lib/lucilia-response";
import { readFileSync, existsSync } from "node:fs";
import { gifts, giftGroups, luciliaNote } from "../lib/lucilia-gifts";

test("os 50 presentes têm valores e identificadores próprios nas cinco categorias", () => {
  assert.equal(gifts.length, 50);
  assert.equal(new Set(gifts.map((gift) => gift.id)).size, 50);
  assert.deepEqual(
    giftGroups.map((group) => group.items.length),
    [13, 11, 13, 6, 7],
  );
  assert.equal(gifts.find((gift) => gift.name === "Fogão")?.value, 1680);
  assert.equal(
    gifts.find((gift) => gift.name === "Máquina de lavar roupa")?.value,
    1850,
  );
  assert.equal(gifts.find((gift) => gift.name === "Air fryer")?.value, 400);
  assert.equal(
    gifts.find(
      (gift) => gift.name === "Estoque de chocolate para evitar discussões",
    )?.value,
    50,
  );
  assert.equal(
    gifts.find((gift) => gift.name === "Ajuda para a viagem de lua de mel")
      ?.value,
    500,
  );
});

test("presente é opcional, validado no servidor e salvo como informação do convidado", () => {
  const response = {
    names: ["Ana Silva"],
    tel: "11988887777",
    request_key: crypto.randomUUID(),
    attendance: true,
    categories: ["adult"],
    message: "Felicidades!",
  };
  for (const giftChoice of ["planned", "given"] as const) {
    const parsed = luciliaResponse.parse({
      ...response,
      giftChoice,
      giftId: gifts[0].id,
    });
    assert.match(
      luciliaNote(parsed),
      /Felicidades!\n\nPresente informado pelo convidado:.*Jogo de panelas \(R\$ 350\)/,
    );
    assert.ok(
      !luciliaResponse.safeParse({ ...response, giftChoice, giftId: "forjado" })
        .success,
    );
    assert.ok(!luciliaResponse.safeParse({ ...response, giftChoice }).success);
  }
  for (const giftChoice of ["later", "none"] as const) {
    assert.ok(luciliaResponse.safeParse({ ...response, giftChoice }).success);
    assert.ok(
      !luciliaResponse.safeParse({
        ...response,
        giftChoice,
        giftId: gifts[0].id,
      }).success,
    );
  }
  assert.ok(
    !luciliaResponse.safeParse({ ...response, giftChoice: "paid" }).success,
  );
  assert.ok(
    !luciliaResponse.safeParse({
      ...response,
      giftChoice: "later",
      message: "a".repeat(1000),
    }).success,
  );
  assert.ok(
    luciliaNote(
      luciliaResponse.parse({
        ...response,
        giftChoice: "given",
        giftId: gifts[0].id,
        message: "a".repeat(800),
      }),
    ).length <= 1000,
  );
});

test("a nova abertura completa mantém a trilha de Ana Laura e João Victor", () => {
  assert.equal(wedding.opening.frames, 121);
  assert.equal(wedding.opening.durationSeconds, 121 / 24);
  assert.deepEqual(
    readFileSync("public" + wedding.music),
    readFileSync("public/convites/ana-laura-e-joao-victor/musica.mp3"),
  );
  for (const file of [
    wedding.opening.video,
    wedding.opening.poster,
    wedding.opening.lastFrame,
  ])
    assert.ok(existsSync("public" + file), file);
});
test("os links e a rota identificam os locais em Catalão", () => {
  const origin = "Matriz Mãe de Deus, Catalão GO";
  const destination = "Casarão Eventos, Catalão GO";
  const route = new URL(routeBetween(wedding.ceremony, wedding.reception)!);
  assert.equal(route.searchParams.get("origin"), origin);
  assert.equal(route.searchParams.get("destination"), destination);
  const church = new URL(directions(wedding.ceremony)!);
  const hall = new URL(directions(wedding.reception)!);
  assert.equal(church.searchParams.get("query"), origin);
  assert.equal(hall.searchParams.get("query"), destination);
  const incomplete = { ...wedding.ceremony, city: "" };
  assert.equal(directions(incomplete), null);
  assert.equal(routeBetween(incomplete, wedding.reception), null);
});
test("fotos são apenas do casal e a data mantém o horário de Brasília", () => {
  assert.equal(wedding.whatsapp, "");
  assert.equal(photos.length, 8);
  assert.equal(
    new Date(wedding.startsAt).toISOString(),
    "2027-04-17T21:30:00.000Z",
  );
});
test("classificação deve acompanhar os nomes e recusa não inclui acompanhantes", () => {
  const response = {
    names: ["Ana Silva", "Bia Silva"],
    tel: "11988887777",
    request_key: crypto.randomUUID(),
    attendance: true,
    message: "Felicidades!",
    categories: ["adult", "child"],
  };
  assert.ok(luciliaResponse.safeParse(response).success);
  assert.ok(
    !luciliaResponse.safeParse({ ...response, categories: ["child", "adult"] })
      .success,
  );
  assert.ok(
    !luciliaResponse.safeParse({ ...response, categories: ["adult"] }).success,
  );
  assert.ok(
    !luciliaResponse.safeParse({ ...response, attendance: false }).success,
  );
  assert.ok(
    luciliaResponse.safeParse({
      ...response,
      names: ["Ana Silva"],
      categories: ["adult"],
      attendance: false,
    }).success,
  );
  assert.ok(
    !luciliaResponse.safeParse({ ...response, message: "a".repeat(1001) })
      .success,
  );
});
