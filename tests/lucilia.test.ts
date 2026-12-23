import test from "node:test";
import assert from "node:assert/strict";
import {
  wedding,
  directions,
  routeBetween,
  photos,
} from "../app/c/lucilia-e-pedro-henrique/details";
import { luciliaResponse } from "../lib/lucilia-response";
test("locais incompletos não geram mapas ou rotas ambíguas; fotos são apenas do casal", () => {
  assert.equal(directions(wedding.ceremony), null);
  assert.equal(routeBetween(wedding.ceremony, wedding.reception), null);
  assert.equal(wedding.whatsapp, "");
  assert.equal(photos.length, 9);
  assert.equal(
    new Date(wedding.startsAt).toISOString(),
    "2027-04-17T21:30:00.000Z",
  );
  const place = { ...wedding.ceremony, coordinates: { lat: -16, lng: -49 } };
  assert.equal(
    new URL(directions(place)!).searchParams.get("destination"),
    "-16,-49",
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
