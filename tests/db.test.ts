import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { phone, eventInput, group } from "../lib/model";
import { calendar } from "../app/c/valeria-e-thiago/calendar";
import { proof } from "../app/c/valeria-e-thiago/details";
import { accepting, type Submission } from "../lib/model";
import { totals } from "../app/(restricted)/Stats";
import { whatsapp } from "../lib/whatsapp";
import { luciliaNote } from "../lib/lucilia-gifts";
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
 create schema storage;
 create table storage.objects (bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema storage to authenticated;
 grant insert on storage.objects to authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[],file_size_limit bigint);
 create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${a}'),('${b}'),('${c}'),('${d}');`);
  for (const file of readdirSync("supabase/migrations").sort()) {
    if (file.endsWith("_ij_catalog.sql")) {
      await sql(`
        update ij_gifts set state='reservado', guest='Teste Pix' where id=3;
        update ij_gifts set state='presenteado', guest='Teste Compra' where id=12;
      `);
    }
    await sql(readFileSync("supabase/migrations/" + file, "utf8"));
  }
  assert.equal(await scalar("select status from events"), "draft");
  assert.equal(await scalar("select count(*) from ij_gifts"), 23);
  assert.equal(await scalar("select count(distinct title) from ij_gifts"), 23);
  assert.equal(
    await scalar("select count(*) from ij_gifts where category=0"),
    12,
  );
  assert.equal(
    await scalar("select guest from ij_gifts where id=3 and state='reservado'"),
    "Teste Pix",
  );
  assert.equal(
    await scalar(
      "select guest from ij_gifts where id=12 and state='presenteado'",
    ),
    "Teste Compra",
  );
  await assert.rejects(
    sql("update ij_gifts set method='Cartão' where id=2"),
    /check constraint/,
  );
  assert.equal(
    await scalar("select cardinality(gift_order) from ij_registry where id=1"),
    23,
  );
  assert.equal(
    await scalar(
      "select count(*) from ij_gifts where price>0 and url like 'https://%'",
    ),
    23,
  );
  await assert.rejects(
    sql("update ij_gifts set archived=true where id=12"),
    /check constraint/,
  );
  await sql("update ij_gifts set price=100, category=1 where id=3");
  assert.equal(
    await scalar("select guest from ij_gifts where state='reservado' and id=3"),
    "Teste Pix",
  );
  await sql("set role service_role");
  await sql(
    "update ij_registry set pix_url='https://example.org/cobranca', gift_order=array[2,1] where id=1",
  );
  await sql("reset role");
  assert.equal(
    await scalar("select gift_order[1] from ij_registry where id=1"),
    2,
  );
  await sql("set role authenticated");
  await assert.rejects(
    sql("update ij_registry set pix_url=null"),
    /permission denied/,
  );
  await sql("reset role");
  await sql("set role anon");
  await assert.rejects(sql("select * from ij_registry"), /permission denied/);
  await assert.rejects(sql("select * from ij_photos"), /permission denied/);
  await sql("reset role");
  const ij = await scalar("select id from events where slug='iara-e-john'");
  const ijRequest = crypto.randomUUID();
  await sql(
    "begin; update events set status='active',starts_at='2099-02-01',deadline='2099-01-01' where id='" +
      ij +
      "';set role service_role",
  );
  const confirmIJ =
    "select record_ij_group('" +
    ij +
    "',array['Ana','Bia'],'37988887777','" +
    ijRequest +
    "',true,'')";
  const receiptIJ = await scalar(confirmIJ);
  assert.equal(await scalar(confirmIJ), receiptIJ);
  await sql(
    "select record_ij_group('" +
      ij +
      "',array['Maria'],'37988887777',gen_random_uuid(),false,'')",
  );
  assert.equal(
    await scalar(
      "select count(*) from guests where event_id='" +
        ij +
        "' and status='confirmed'",
    ),
    2,
  );
  await sql("rollback");
  assert.equal(await scalar("select count(*) from guests"), 0);
  await sql(
    `insert into profiles(id,name,email) select id,'Teste',id::text from auth.users;insert into platform_roles(user_id) values('${a}')`,
  );
  await as(a);
  const e = await scalar(
    `select save_event('{"title":"Teste","kind":"Teste","slug":"teste","hosts":"QA","venue":"Local","address":"Rua X","starts_at":"2099-01-01","deadline":"2098-01-01","status":"active","accepting":true,"capacity":3,"per_group":2}',array['${b}','${d}']::uuid[])`,
  );
  const k = crypto.randomUUID();
  const beach = await scalar(
    "select id from events where slug='eremilson-e-carlos'",
  );
  const toast = (id = beach, arrival = "morning") =>
    `select record_beach_group('${id}',array['Ana','Bia'],'11912345678','${k}','${arrival}','Viagem')`;
  await sql("reset role; set role anon");
  await assert.rejects(sql(toast()), /permission denied/);
  await sql("reset role; set role service_role");
  assert.equal(
    await scalar(`select visible from invitation_models where id='${beach}'`),
    false,
  );
  await assert.rejects(sql(toast()), /closed/);
  await assert.rejects(sql(toast(e)), /missing/);
  await sql(
    `update events set status='active',starts_at='2099-02-01',deadline='2099-01-01' where id='${beach}'`,
  );
  await assert.rejects(sql(toast(beach, "invalid")), /check constraint/);
  assert.equal(await scalar("select count(*) from guests"), 0);
  const ticket = await scalar(toast());
  assert.equal(await scalar(toast()), ticket);
  await assert.rejects(sql(toast(beach, "start")), /conflict/);
  assert.deepEqual(
    (await db.query("select arrival,guess,quantity from rsvp_submissions"))
      .rows,
    [{ arrival: "morning", guess: "Viagem", quantity: 2 }],
  );
  await as(b);
  assert.equal(await scalar("select count(*) from rsvp_submissions"), 0);
  await sql(
    `reset role; delete from rsvp_submissions where event_id='${beach}'`,
  );
  {
    const wedding = await scalar(
      "select id from events where slug='gleidson-e-irene'",
    );
    const weddingKey = crypto.randomUUID(),
      absenceKey = crypto.randomUUID();
    const weddingCall = (
      key = weddingKey,
      present = true,
      note = "Felicidades!",
    ) =>
      `select record_wedding_group('${wedding}',array[${present ? "'Maria','José'" : "'Lia'"}],'86988887777','${key}',${present},'${note}')`;
    await sql("reset role;set role anon");
    await assert.rejects(sql(weddingCall()), /permission denied/);
    await sql("reset role;set role authenticated");
    await assert.rejects(sql(weddingCall()), /permission denied/);
    await sql("reset role;set role service_role");
    await assert.rejects(sql(weddingCall()), /closed/);
    await sql(
      `update events set status='active',starts_at='2099-02-01',deadline='2099-01-01',capacity=2 where id='${wedding}'`,
    );
    const weddingReceipt = await scalar(weddingCall());
    assert.equal(await scalar(weddingCall()), weddingReceipt);
    await assert.rejects(
      sql(weddingCall(weddingKey, true, "Alterada")),
      /conflict/,
    );
    const absenceReceipt = await scalar(weddingCall(absenceKey, false));
    assert.equal(await scalar(weddingCall(absenceKey, false)), absenceReceipt);
    assert.equal(
      await scalar(
        `select sum(quantity) from rsvp_submissions where event_id='${wedding}' and status='confirmed'`,
      ),
      2,
    );
    assert.equal(
      await scalar(
        `select status from guests where event_id='${wedding}' and name='Lia'`,
      ),
      "cancelled",
    );
    assert.equal(
      await scalar(
        `select message from rsvp_submissions where event_id='${wedding}' and attendance=false`,
      ),
      "Felicidades!",
    );
    await as(b);
    assert.equal(
      await scalar(
        `select count(*) from rsvp_submissions where event_id='${wedding}'`,
      ),
      0,
    );
    await sql(
      `reset role;delete from rsvp_submissions where event_id='${wedding}';update events set status='draft' where id='${wedding}'`,
    );
  }
  {
    await sql("reset role");
    const lucilia = await scalar(
      "select id from events where slug='lucilia-e-pedro-henrique'",
    );
    const request = crypto.randomUUID();
    const giftNote = luciliaNote({
      message: "Felicidades!",
      giftChoice: "planned",
      giftId: "presente-1-1",
    });
    const call = (
      categories = "'adult','child'",
      key = request,
      attending = true,
    ) =>
      `select record_lucilia_group('${lucilia}',array[${attending ? "'Ana','Bia'" : "'Ana'"}],'11988887777','${key}',${attending},'${giftNote}',array[${categories}])`;
    for (const role of ["anon", "authenticated"]) {
      await sql(`reset role;set role ${role}`);
      await assert.rejects(sql(call()), /permission denied/);
    }
    await sql("reset role;set role service_role");
    await assert.rejects(sql(call()), /closed/);
    await sql(
      `update events set status='active',accepting=true,starts_at='2099-02-01',deadline='2099-01-01',capacity=2 where id='${lucilia}'`,
    );
    await assert.rejects(sql(call("'child','adult'")), /answer/);
    await assert.rejects(sql(call("'adult'")), /answer/);
    const receipt = await scalar(call());
    assert.equal(
      await scalar(
        `select message from rsvp_submissions where event_id='${lucilia}' and code='${receipt}'`,
      ),
      giftNote,
    );
    assert.equal(await scalar(call()), receipt);
    await assert.rejects(sql(call("'adult','adult'")), /conflict/);
    await assert.rejects(
      sql(call("'adult','child'", crypto.randomUUID())),
      /capacity/,
    );
    assert.deepEqual(
      (
        await db.query(
          `select category,count(*)::int as total from guests where event_id='${lucilia}' and status='confirmed' group by category order by category`,
        )
      ).rows,
      [
        { category: "adult", total: 1 },
        { category: "child", total: 1 },
      ],
    );
    const absenceKey = crypto.randomUUID();
    const absence = await scalar(call("'adult'", absenceKey, false));
    assert.equal(await scalar(call("'adult'", absenceKey, false)), absence);
    assert.equal(
      await scalar(
        `select sum(quantity) from rsvp_submissions where event_id='${lucilia}' and status='confirmed'`,
      ),
      2,
    );
    await as(b);
    assert.equal(
      await scalar(`select count(*) from guests where event_id='${lucilia}'`),
      0,
    );
    await sql(
      `reset role;delete from rsvp_submissions where event_id='${lucilia}';update events set status='draft',accepting=false where id='${lucilia}'`,
    );
  }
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
  await sql("reset role;set role service_role");
  assert.equal(
    await scalar(`select hosts from invitation_models where id='${e}'`),
    "QA",
  );
  await as(a);
  // Public samples follow edits in every status and never inherit private data.
  await sql(
    `update events set hosts='QA Atualizado',status='archived' where id='${e}'`,
  );
  await assert.rejects(
    sql("select * from invitation_models"),
    /permission denied/,
  );
  await assert.rejects(
    sql(`delete from invitation_models where id='${e}'`),
    /permission denied/,
  );
  await sql("reset role;set role service_role");
  assert.equal(
    await scalar(`select hosts from invitation_models where id='${e}'`),
    "QA Atualizado",
  );
  assert.equal(
    await scalar(`select visible from invitation_models where id='${e}'`),
    true,
  );
  // A deliberate removal through Codex remains removed after another event save.
  await sql(`update invitation_models set visible=false where id='${e}'`);
  await as(a);
  await sql(`update events set status='draft' where id='${e}'`);
  await sql("reset role;set role service_role");
  assert.equal(
    await scalar(`select visible from invitation_models where id='${e}'`),
    false,
  );
  await as(a);
  await sql(`delete from events where id='${e}'`);
  assert.equal(await scalar("select count(*) from guests"), 0);
  await sql("reset role;set role service_role");
  assert.equal(
    await scalar(`select hosts from invitation_models where id='${e}'`),
    "QA Atualizado",
  );
  assert.equal(
    await scalar(
      `select count(*) from information_schema.columns where table_name='invitation_models' and column_name in ('venue','address','whatsapp','deadline','starts_at')`,
    ),
    0,
  );
  await sql("reset role;set role anon");
  await assert.rejects(
    sql("select * from invitation_models"),
    /permission denied/,
  );
  await as(a);

  // Exercise the seeded draft inside this disposable PostgreSQL instance only.
  const wedding = await scalar(
    "select id from events where slug='valeria-e-thiago'",
  );
  const submitWedding = (n: number) =>
    db.query("select record_group($1,$2,$3,$4,$5)", [
      wedding,
      proof.slug,
      ["Ana", "Bia", "Caio", "Davi", "Eva"].slice(0, n),
      "11988887777",
      crypto.randomUUID(),
    ]);
  const change = async (fields: string) => {
    await as(a);
    await sql(
      `select save_event(to_jsonb(e)||'${fields}'::jsonb,array['${b}']::uuid[]) from events e where id='${wedding}';reset role;set role service_role`,
    );
  };
  await sql("reset role;set role service_role");
  await assert.rejects(submitWedding(1), /closed/);
  await change(
    '{"status":"active","deadline":"2098-01-01","starts_at":"2099-01-01","expires_at":"2001-01-01"}',
  );
  await assert.rejects(submitWedding(1), /closed/);
  await change('{"expires_at":null,"status":"disabled"}');
  await assert.rejects(submitWedding(1), /closed/);
  await change('{"status":"archived"}');
  await assert.rejects(submitWedding(1), /closed/);
  await change('{"status":"active","accepting":false}');
  await assert.rejects(submitWedding(1), /closed/);
  await change('{"accepting":true,"expires_at":"2100-01-01"}');
  await assert.rejects(
    sql(
      `select record_group('${wedding}','outro',array['Ana'],'11988887777','${crypto.randomUUID()}')`,
    ),
    /missing/,
  );
  for (const count of [1, 3, 5]) await submitWedding(count);
  await as(b);
  const rs = await db.query<Submission>("select * from rsvp_submissions");
  assert.deepEqual(totals(rs.rows), {
    "Formulários recebidos": 3,
    "Pessoas confirmadas": 9,
  });
  assert(
    rs.rows.every(
      (r) =>
        r.event_id === wedding &&
        r.contact === "Ana" &&
        r.created_at &&
        r.phone === "11988887777" &&
        r.status === "confirmed",
    ),
  );
  assert.equal(await scalar("select count(*) from notifications"), 3);
  assert.equal(await scalar("select count(*) from guests"), 9);
  assert.equal(
    await scalar(
      "select string_agg(name,',' order by position) from guests join rsvp_submissions r on r.id=submission_id where quantity=3",
    ),
    "Ana,Bia,Caio",
  );
  const removeId = await scalar(
    "select id from rsvp_submissions where quantity=3",
  );
  await as(c);
  await assert.rejects(
    sql(`delete from rsvp_submissions where id='${removeId}'`),
    /permission denied/,
  );
  for (const table of ["guests", "rsvp_submissions", "notifications"])
    assert.equal(await scalar("select count(*) from " + table), 0);
  await sql("reset role;set role service_role");
  await sql(
    `delete from rsvp_submissions where event_id='${wedding}' and id='${removeId}'`,
  );
  assert.equal(await scalar("select count(*) from guests"), 6);
  assert.equal(await scalar("select count(*) from rsvp_submissions"), 2);
  assert.equal(await scalar("select count(*) from notifications"), 2);
  const large = await scalar(
    "select id from rsvp_submissions where quantity=5",
  );
  const lead = await scalar(
    `select id from guests where submission_id='${large}' and position=1`,
  );
  await as(c);
  await assert.rejects(
    sql(`select manage_guest('${wedding}','${lead}','delete')`),
    /denied/,
  );
  await as(b);
  await sql(`select manage_guest('${wedding}','${lead}','delete')`);
  assert.equal(
    await scalar(`select quantity from rsvp_submissions where id='${large}'`),
    4,
  );
  assert.equal(
    await scalar(`select contact from rsvp_submissions where id='${large}'`),
    "Bia",
  );
  assert.equal(
    await scalar(
      `select string_agg(position::text,',' order by position) from guests where submission_id='${large}'`,
    ),
    "1,2,3,4",
  );
  const newLead = await scalar(
    `select id from guests where submission_id='${large}' and position=1`,
  );
  await sql(`select manage_guest('${wedding}','${newLead}','cancel')`);
  await sql(
    `select manage_guest('${wedding}','${newLead}','edit','Bia Atualizada','11988886666')`,
  );
  assert.equal(
    await scalar(`select contact from rsvp_submissions where id='${large}'`),
    "Bia Atualizada",
  );
  for (const guest of (
    await db.query<{ id: string }>(
      `select id from guests where submission_id='${large}' order by position`,
    )
  ).rows)
    await sql(`select manage_guest('${wedding}','${guest.id}','delete')`);
  assert.equal(await scalar("select count(*) from guests"), 1);
  assert.equal(await scalar("select count(*) from rsvp_submissions"), 1);
  assert.equal(await scalar("select count(*) from notifications"), 1);
  await as(a);
  await sql(
    `select save_event(to_jsonb(e),'{}'::uuid[]) from events e where id='${wedding}'`,
  );
  await as(b);
  assert.equal(await scalar("select count(*) from events"), 0);
  await as(a);
  await sql(
    `select save_event(to_jsonb(e),array['${b}']::uuid[]) from events e where id='${wedding}'`,
  );
  await as(b);
  assert.equal(await scalar("select count(*) from events"), 1);
  assert.equal(await scalar("select status from events"), "active");
  await sql("reset role;set role service_role");
  await sql(
    `delete from rsvp_submissions where event_id='${wedding}' and id='${removeId}'`,
  );
  await sql("reset role;set role anon");
  await assert.rejects(
    sql(
      `delete from rsvp_submissions where event_id='${wedding}' and id='${removeId}'`,
    ),
    /permission denied/,
  );
  await sql("reset role");
  await sql(readFileSync("supabase/seeds/jamyle.sql", "utf8"));
  await sql(
    "update events set starts_at=now()+interval '2 days', deadline=now()+interval '1 day' where slug='jamyle'",
  );
  const jamyle = await scalar("select id from events where slug='jamyle'");
  const key15 = crypto.randomUUID();
  const record = (ages: string) =>
    sql(
      `select record_jamyle_group('${jamyle}',array['Ana Teste','Bia Teste'],'11988887777','${key15}',array[${ages}])`,
    );
  await sql("set role anon");
  await assert.rejects(record("35,0"), /permission denied/);
  await sql("reset role;set role service_role");
  for (const ages of ["35", "35,-1", "35,null"])
    await assert.rejects(record(ages), /invalid_age/);
  await record("35,0");
  await record("35,0");
  await assert.rejects(record("35,1"), /conflict/);
  await sql("reset role");
  const jamyleId = await scalar(
    `select id from guests where event_id='${jamyle}' and position=2`,
  );
  const readAge = () => scalar(`select age from guests where id='${jamyleId}'`);
  assert.equal(await readAge(), 0);
  const editAge = `select edit_jamyle_guest('${jamyle}','${jamyleId}','Bia Teste','11988887777',5)`;
  await as(b);
  await assert.rejects(sql(editAge), /denied/);
  await as(a);
  await sql(editAge);
  assert.equal(await readAge(), 5);
  assert.equal(
    await scalar(`select count(*) from guests where event_id='${jamyle}'`),
    2,
  );
});

test("Casamento, fuso de Brasília, agenda e WhatsApp opcional", () => {
  assert(accepting(proof, Date.parse("2027-01-07T02:59:59.999Z")));
  assert(!accepting(proof, Date.parse("2027-01-07T03:00:00Z")));
  assert(
    !accepting(
      { ...proof, expires_at: "2027-01-03T03:00:00Z" },
      Date.parse("2027-01-03T03:00:00Z"),
    ),
  );
  const ics = calendar(proof.starts_at, proof.venue, proof.address);
  assert(ics.includes("DTSTART:20270116T143000Z"));
  assert(!ics.includes("DTEND"));
  assert(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert(ics.replaceAll("\r\n ", "").includes("Aquários\\, Vinhedo – SP"));
  const data = {
    ...proof,
    kind: "Casamento",
    hosts: "Valéria & Thiago",
    whatsapp: null,
  };
  assert.equal(whatsapp(data, ["Ana"], "11988887777"), undefined);
  const link = new URL(
    whatsapp(
      { ...data, whatsapp: "5511999998888" },
      ["Ana", "Bia", "Caio"],
      "11988887777",
    )!,
  );
  assert.equal(link.host, "wa.me");
  assert.match(
    link.searchParams.get("text")!,
    /Olá, Valéria e Thiago!.*16\/01\/2027.*Quantidade de pessoas: 3.*1. Ana\n2. Bia\n3. Caio.*\(11\) 98888-7777\./s,
  );
});
