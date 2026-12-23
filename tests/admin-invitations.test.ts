import test from "node:test";
import assert from "node:assert/strict";
import { invitationEntries, invitationDesigns } from "../lib/admin-invitations";
import type { EventRow } from "../lib/model";
import { wedding as lucilia } from "../app/c/lucilia-e-pedro-henrique/details";

const saved = (slug: string) =>
  ({
    id: crypto.randomUUID(),
    slug,
    title: slug,
    hosts: slug,
    kind: "Convite",
    status: "draft",
    starts_at: "2027-02-13T19:00:00-03:00",
  }) as EventRow;

test("a miniatura de Lucília e Pedro Henrique usa a capa com foto e não o envelope", () => {
  const item = invitationEntries([saved(lucilia.slug)]).find(
    (i) => i.design.slug === lucilia.slug,
  );
  assert.equal(item?.design.cover, lucilia.share.image);
});

test("artes e eventos salvos resultam em uma única entrada por convite", () => {
  const events = invitationDesigns.map((design) => saved(design.slug));
  const entries = invitationEntries(events);
  assert.equal(entries.length, invitationDesigns.length);
  assert.equal(
    new Set(entries.map((entry) => entry.design.slug)).size,
    invitationDesigns.length,
  );
  assert(entries.some((entry) => entry.design.slug === "melinda"));
  assert(
    entries.every(
      (entry) =>
        entry.event?.id ===
        events.find((event) => event.slug === entry.design.slug)?.id,
    ),
  );
  assert(entries.every((entry) => entry.design.cover));
});

test("prévia sem cadastro permanece na lista e convites novos não são ocultados", () => {
  const extra = saved("novo-evento");
  const entries = invitationEntries([extra]);
  assert.equal(entries.length, invitationDesigns.length + 1);
  assert.equal(
    entries.filter((entry) => !entry.event).length,
    invitationDesigns.length,
  );
  assert.equal(
    entries.find((entry) => entry.design.slug === extra.slug)?.event,
    extra,
  );
});

test("a mesma fonte não duplica uma entrada e mantém os dados do evento", () => {
  const event = saved("aniversariomoises");
  const entries = invitationEntries(
    [event, event],
    [...invitationDesigns, invitationDesigns[0]],
  );
  assert.equal(entries.length, invitationDesigns.length);
  assert.equal(
    entries.find((entry) => entry.design.slug === event.slug)?.event,
    event,
  );
});
