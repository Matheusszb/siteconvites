import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { phone, eventInput, group } from "../lib/model";
import { whatsapp } from "../lib/whatsapp";
test("telefone, grupo, prazo e mensagem", () => {
  assert.equal(phone.parse("(11) 99999-9999"), "11999999999");
  assert(!phone.safeParse("000000000").success);
  assert(
    !group.safeParse({
      names: ["Ana", " "],
      tel: "11912345678",
      request_key: crypto.randomUUID(),
    }).success,
  );
  const info = {
    hosts: "Valéria & Thiago",
    kind: "Casamento",
    starts_at: "2027-01-16T11:30:00-03:00",
    whatsapp: null,
  };
  assert.equal(whatsapp(info, ["Ana"], "11999998888"), undefined);
  const url = whatsapp(
    { ...info, whatsapp: "5511999998888" },
    ["Ana", "José"],
    "11999998888",
  )!;
  assert(url.startsWith("https://wa.me/5511999998888?text="));
  assert.match(
    decodeURIComponent(url),
    /Valéria & Thiago.*2 pessoas.*2. José.*16\/01\/2027/s,
  );
  assert(
    eventInput.safeParse({
      ...info,
      title: "Teste",
      address: "Rua X",
      venue: "Local",
      slug: "meu-evento",
      whatsapp: "",
      starts_at: "2027-01-16T11:30",
      deadline: "2027-01-06T23:59:59",
      status: "draft",
      capacity: "",
      per_group: "20",
    }).success,
  );
});
test("PostgreSQL, migrações, transações e RLS", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const [a, b, c, d] = Array.from({ length: 4 }, () => crypto.randomUUID());
  const sql = (q: string) => db.exec(q);
  const scalar = async (q: string) =>
    Object.values((await db.query<Record<string, string>>(q)).rows[0])[0];
  const as = async (id: string) =>
    sql(
      "reset role;set role authenticated;set request.jwt.claim.sub='" +
        id +
        "'",
    );
  await sql(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${a}'),('${b}'),('${c}'),('${d}');`);
  for (const file of readdirSync("supabase/migrations").sort())
    await sql(readFileSync("supabase/migrations/" + file, "utf8"));
  assert.equal(await scalar("select status from events"), "draft");
  assert.equal(await scalar("select count(*) from guests"), 0);
  await sql(
    `insert into profiles(id,name,email) select id,'Teste',id::text from auth.users;insert into platform_roles(user_id) values('${a}')`,
  );
  await as(a);
  const e = await scalar(
    `select save_event('{"title":"Teste","kind":"Teste","slug":"teste","hosts":"QA","venue":"Local","address":"Rua X","starts_at":"2099-01-01","deadline":"2098-01-01","status":"active","accepting":true,"capacity":3,"per_group":2}',array['${b}','${d}']::uuid[])`,
  );
  const k = crypto.randomUUID();
  const add = (names: string, key = crypto.randomUUID() as string) =>
    `select record_group('${e}','teste',array[${names}],'11988887777','${key}')`;
  await sql("reset role; set role anon");
  await assert.rejects(sql("select * from guests"), /permission denied/);
  await assert.rejects(sql(add("'Ana'")), /permission denied/);
  await sql("reset role; set role service_role");
  await assert.rejects(sql(add("'Ana','Bia','Eva'")), /size/);
  await assert.rejects(sql(add("'Ana',''")), /check constraint/);
  assert.equal(await scalar("select count(*) from rsvp_submissions"), 0);
  const initial = await scalar(add("'Ana','Bia'", k));
  assert.equal(await scalar(add("'Ana','Bia'", k)), initial);
  await assert.rejects(sql(add("'Ana'", k)), /conflict/);
  await scalar(add("'Eva'"));
  await assert.rejects(sql(add("'Outra'")), /capacity/);
  await as(b);
  assert.equal(await scalar("select count(*) from events"), 1);
  assert.equal(await scalar("select count(*) from guests"), 3);
  assert.equal(await scalar("select count(*) from notifications"), 2);
  assert.equal(
    await scalar("select distinct phone from rsvp_submissions"),
    "11988887777",
  );
  const g = await scalar("select id from guests where name='Ana'");
  const edit = `select manage_guest('${e}','${g}','edit','Ana Nova','11988886666')`;
  await sql(edit);
  await assert.rejects(sql(add("'Ana'")), /permission denied/);
  await assert.rejects(
    sql(`insert into platform_roles(user_id) values('${b}')`),
    /permission denied/,
  );
  await as(c);
  for (const table of [
    "events",
    "guests",
    "event_members",
    "rsvp_submissions",
    "notifications",
    "platform_roles",
  ])
    assert.equal(await scalar("select count(*) from " + table), 0);
  await assert.rejects(sql(edit), /denied/);
  await as(d);
  assert.equal(
    await scalar("select contact from rsvp_submissions where quantity=2"),
    "Ana Nova",
  );
  await sql(`select manage_guest('${e}','${g}','attendance',null,null,true)`);
  assert.equal(
    await scalar("select attended from guests where name='Ana Nova'"),
    true,
  );
  await sql(`select manage_guest('${e}','${g}','cancel')`);
  assert.equal(
    await scalar("select count(*) from guests where status='cancelled'"),
    2,
  );
  await sql(`reset role; update profiles set active=false where id='${d}'`);
  await as(d);
  assert.equal(await scalar("select count(*) from events"), 0);
  await as(a);
  await sql(
    `update events set deadline=now()-interval '1 day' where id='${e}'; reset role;set role service_role`,
  );
  await assert.rejects(sql(add("'Late'")), /closed/);
  await as(a);
  await sql(`delete from events where id='${e}'`);
  assert.equal(await scalar("select count(*) from guests"), 0);
});
