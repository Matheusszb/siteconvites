import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import {
  applyChange,
  listing,
  change,
} from "../app/c/felipe-e-mirella/catalog";
import { slug } from "../app/c/felipe-e-mirella/details";
import original from "../app/c/felipe-e-mirella/initial-gifts.json";

const list = listing.parse({ items: original, revision: crypto.randomUUID() });
test("Felipe e Mirella: cotas, fotos originais e publicação do catálogo", () => {
  assert.equal(list.items.length, 34);
  assert.deepEqual(
    list.items.slice(0, 4).map((g) => g.value),
    [1500, 700, 1200, 1000],
  );
  const photos = list.items.slice(4).map((g) => g.photo);
  assert.equal(new Set(photos).size, 30);
  for (const photo of photos)
    assert(
      fs.existsSync(
        "public/images/" + slug + "/presentes/" + photo?.split("/").pop(),
      ),
    );
  assert.equal(
    list.items.slice(4).reduce((sum, g) => sum + g.value, 0),
    20820,
  );
  const next = applyChange(list.items, { op: "move", id: "sofa", to: 33 });
  assert.equal(next[33].id, "sofa");
  const add = change.parse({
    id: null,
    op: "save",
    name: "Teste",
    description: "Descrição",
    value: 127.45,
    to: 0,
    visible: true,
    resetPhoto: false,
  });
  const items = applyChange(next, add);
  assert.equal(items[0].value, 127.45);
  assert.deepEqual(applyChange(items, { op: "delete", id: items[0].id }), next);
  assert.equal(change.safeParse({ ...add, value: 0 }).success, false);
  assert.equal(change.safeParse({ ...add, value: 1.111 }).success, false);
  assert.equal(
    applyChange(items, { op: "toggle", id: "piscina" }).find(
      (g) => g.id === "piscina",
    )?.visible,
    false,
  );
});

test("Políticas do catálogo e das fotos se limitam ao casal e administradores ativos", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const sql = (query: string) => db.exec(query);
  const [admin, couple, other, event, another] = Array.from({ length: 5 }, () =>
    crypto.randomUUID(),
  );
  const asUser = (id: string) =>
    sql(
      "reset role;set role authenticated;set request.jwt.claim.sub='" +
        id +
        "'",
    );
  const count = async (table: string) =>
    (await db.query<{ n: number }>("select count(*)::int as n from " + table))
      .rows[0].n;
  await sql(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;
 create schema storage;
 create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[],file_size_limit bigint);
 create table storage.objects(bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema storage to authenticated;
 grant insert on storage.objects to authenticated;
 insert into auth.users values ('${admin}'),('${couple}'),('${other}');`);
  await sql(
    fs.readFileSync("supabase/migrations/20261215142944_platform.sql", "utf8"),
  );
  await sql(`insert into public.profiles(id,name,email) select id,'Nome',id::text from auth.users;
 insert into public.platform_roles(user_id) values('${admin}');
 insert into public.events(id,slug,title,hosts,kind,starts_at,venue,address,deadline)
 select id,slug,'Evento','Casal','Casamento','2027-04-03T16:30:00-03','Jardim','Centro','2027-03-01T10:00:00-03' from
 (values ('${event}'::uuid,'${slug}'),('${another}'::uuid,'vizinho')) as couples(id,slug);
 insert into public.event_members(event_id,user_id) values('${event}','${couple}'),('${another}','${other}')`);
  const file = fs
    .readdirSync("supabase/migrations")
    .find((f) => f.endsWith("_felipe_mirella_gifts.sql"))!;
  await sql(fs.readFileSync("supabase/migrations/" + file, "utf8"));
  const { items, revision } = (
    await db.query<{ items: unknown; revision: string }>(
      "select items,revision from fm_gift_lists",
    )
  ).rows[0];
  assert.deepEqual(items, original);
  const see = "public.fm_gift_lists";
  const upload = (uid: string) =>
    sql(
      "insert into storage.objects values('" +
        slug +
        "-presentes','" +
        uid +
        "/" +
        crypto.randomUUID() +
        ".webp')",
    );
  await sql("set role anon");
  await assert.rejects(count(see));
  await asUser(other);
  assert.equal(await count(see), 0);
  await sql("update fm_gift_lists set items='[]'");
  await assert.rejects(upload(other));
  await asUser(couple);
  assert.equal(await count(see), 1);
  await upload(couple);
  await assert.rejects(upload(other));
  const update = () =>
    db.query<{ revision: string }>(
      "update fm_gift_lists set items=jsonb_set(items,'{0,visible}','false') where revision='" +
        revision +
        "' returning items,revision",
    );
  const saved = await update();
  assert.equal(saved.rows.length, 1);
  assert.notEqual(saved.rows[0].revision, revision);
  assert.equal((await update()).rows.length, 0);
  await assert.rejects(sql("update fm_gift_lists set items='[{}]'"));
  await assert.rejects(
    sql("update fm_gift_lists set event_id='" + another + "'"),
  );
  await sql(
    "reset role;update profiles set active=false where id='" + couple + "'",
  );
  await asUser(couple);
  assert.equal(await count(see), 0);
  await assert.rejects(upload(couple));
  await asUser(admin);
  assert.equal(await count(see), 1);
  await upload(admin);
  await sql("reset role;set role service_role");
  assert.equal(await count(see), 1);
  await assert.rejects(sql("update fm_gift_lists set items='[]'"));
});
