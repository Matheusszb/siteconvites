import "server-only";
import { ready, service, identity } from "@/lib/db";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  gifts,
  payment,
  slug,
  type Answer,
  type Gift,
  type Method,
  type Photo,
} from "./details";

export const local =
  !ready &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
  !process.env.SUPABASE_SECRET_KEY &&
  process.env.NODE_ENV === "development" &&
  !process.env.VERCEL;
const directory = join(process.cwd(), ".qa", "ij-data");
const bucket = "ij-album";
const cookie = "ij-local-session";
export function localPassword() {
  if (!local) throw Error("Local only");
  mkdirSync(directory, { recursive: true });
  const file = join(directory, "admin.txt");
  if (!existsSync(file))
    writeFileSync(file, randomUUID(), { mode: 0o600, flag: "wx" });
  return readFileSync(file, "utf8");
}
export async function login(password: string) {
  if (!local || password !== localPassword()) return false;
  localDB().prepare("delete from sessions where expires<=?").run(Date.now());
  const session = randomUUID();
  localDB()
    .prepare("insert into sessions values(?,?)")
    .run(session, Date.now() + 3600000);
  (await cookies()).set(cookie, session, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 3600,
    path: "/c/" + slug,
  });
  return true;
}
export async function adminId() {
  if (local) {
    const sid = (await cookies()).get(cookie)?.value;
    return sid &&
      localDB()
        .prepare("select id from sessions where id=? and expires>?")
        .get(sid, Date.now())
      ? "local"
      : null;
  }
  const ctx = await identity();
  if (!ctx) return null;
  const { data, error } = await ctx.db
    .from("events")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data?.id as string | undefined;
}
export async function active() {
  if (local) return true;
  if (!ready) return false;
  const { data } = await service()
    .from("events")
    .select("expires_at")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
  return (
    !!data && (!data.expires_at || Date.parse(data.expires_at) > Date.now())
  );
}

let instance: import("node:sqlite").DatabaseSync | undefined;
function localDB() {
  if (!local) throw Error("Local only");
  mkdirSync(directory, { recursive: true });
  if (instance) return instance;
  const { DatabaseSync } = process.getBuiltinModule(
    "node:sqlite",
  ) as typeof import("node:sqlite");
  const db = new DatabaseSync(join(directory, "wedding.sqlite"));
  db.exec(`pragma busy_timeout=3000;
 create table if not exists sessions(id text primary key,expires integer);
 create table if not exists gifts(id integer primary key,title text,category integer,state text default 'disponível',guest text,method text);
 create table if not exists photos(id text primary key,guest text,image blob);
 create table if not exists answers(id text primary key,names text,phone text,attendance integer);`);
  if (
    !db
      .prepare("select 1 from pragma_table_info('gifts') where name='method'")
      .get()
  )
    db.exec("alter table gifts add column method text");
  // Upgrade only once so reopening the local panel preserves edits and removals.
  if (
    !db
      .prepare("select 1 from pragma_table_info('gifts') where name='archived'")
      .get()
  ) {
    db.exec(`begin immediate;
      alter table gifts add column price integer;
      alter table gifts add column url text;
      alter table gifts add column picture text;
      alter table gifts add column artwork text;
      alter table gifts add column archived integer not null default 0;
      create unique index if not exists ij_current_title on gifts(lower(trim(title))) where archived=0;
      create table registry(id integer primary key,pix_url text,gift_order text not null);
    `);
    try {
      db.prepare("insert into registry(id,gift_order) values(1,?)").run(
        JSON.stringify(gifts.map((g) => g.id)),
      );
      const seed = db.prepare(
        "insert or ignore into gifts(id,title,category) values(?,?,?)",
      );
      const fill = db.prepare(
        "update gifts set title=?,category=?,price=?,url=? where id=?",
      );
      for (const g of gifts) {
        seed.run(g.id, g.title, g.category);
        fill.run(g.title, g.category, g.price ?? null, g.url ?? null, g.id);
      }
      db.exec("commit");
    } catch (error) {
      db.exec("rollback");
      throw error;
    }
  }
  instance = db;
  return db;
}
export function respond(answer: Answer) {
  const { id, names, phone, attendance } = answer;
  const db = localDB();
  const key = JSON.stringify(names);
  db.prepare("insert or ignore into answers values(?,?,?,?)").run(
    id,
    key,
    phone,
    Number(attendance),
  );
  return !!db
    .prepare(
      "select id from answers where id=? and names=? and phone=? and attendance=?",
    )
    .get(id, key, phone, Number(attendance));
}
export function answers(): Answer[] {
  return localDB()
    .prepare("select * from answers")
    .all()
    .map((row) => ({
      id: String(row.id),
      phone: String(row.phone),
      names: JSON.parse(String(row.names)),
      attendance: !!row.attendance,
    }));
}
export function removeAnswer(id: string) {
  return (
    localDB().prepare("delete from answers where id=?").run(id).changes === 1
  );
}
async function registrySettings(): Promise<{
  pix_url: string | null;
  gift_order: number[];
}> {
  if (local) {
    const row = localDB()
      .prepare("select pix_url, gift_order from registry where id=1")
      .get()!;
    return {
      pix_url: row.pix_url as string | null,
      gift_order: JSON.parse(String(row.gift_order)),
    };
  }
  const { data, error } = await service()
    .from("ij_registry")
    .select("pix_url,gift_order")
    .eq("id", 1)
    .single();
  if (error) throw error;
  return data;
}

async function listGifts(admin = false): Promise<Gift[]> {
  const fields =
    "id,title,category,state,price,url,picture" +
    (admin ? ",guest,method" : "");
  if (local)
    return localDB()
      .prepare("select " + fields + " from gifts where archived=0 order by id")
      .all()
      .map((r) => ({ ...r })) as Gift[];
  const { data, error } = await service()
    .from("ij_gifts")
    .select(fields)
    .eq("archived", false)
    .order("id");
  if (error) throw error;
  return data as unknown as Gift[];
}

export async function registry(admin = false) {
  const [items, settings] = await Promise.all([
    listGifts(admin),
    registrySettings(),
  ]);
  return {
    items: orderGifts(items, settings.gift_order),
    payment: settings.pix_url || payment,
  };
}
function orderGifts(items: Gift[], order: number[]) {
  const positions = new Map(order.map((id, index) => [id, index]));
  items.sort(
    (a, b) =>
      (positions.get(a.id) ?? order.length) -
      (positions.get(b.id) ?? order.length),
  );
  return items;
}

export async function updatePayment(url: string) {
  if (local)
    return (
      localDB().prepare("update registry set pix_url=? where id=1").run(url)
        .changes === 1
    );
  const { data, error } = await service()
    .from("ij_registry")
    .update({ pix_url: url })
    .eq("id", 1)
    .select("id");
  if (error) throw error;
  return data.length === 1;
}

export async function moveGift(id: number, position: number) {
  const { gift_order } = await registrySettings();
  const items = orderGifts(await listGifts(), gift_order);
  const ids = items.map((g) => g.id);
  if (!ids.includes(id) || position > ids.length) return false;
  ids.splice(ids.indexOf(id), 1);
  ids.splice(position - 1, 0, id);
  if (local)
    return (
      localDB()
        .prepare("update registry set gift_order=? where id=1 and gift_order=?")
        .run(JSON.stringify(ids), JSON.stringify(gift_order)).changes === 1
    );
  const { data, error } = await service()
    .from("ij_registry")
    .update({ gift_order: ids })
    .eq("id", 1)
    .eq("gift_order", "{" + gift_order.join(",") + "}")
    .select("id");
  if (error) throw error;
  return data.length === 1;
}

type Product = Pick<Gift, "title" | "category" | "price" | "url">;
export async function saveGift(
  id: number | null,
  item: Product,
  image?: Buffer,
) {
  const photo = image
    ? { picture: randomUUID(), artwork: image.toString("base64") }
    : undefined;
  const values = { ...item, ...photo };
  if (local) {
    const db = localDB();
    if (
      db
        .prepare(
          "select 1 from gifts where lower(title)=lower(?) and archived=0 and id<>?",
        )
        .get(item.title, id ?? -1)
    )
      return false;
    const fields = Object.keys(values);
    if (id === null)
      return (
        db
          .prepare(
            "insert into gifts(" +
              fields.join(",") +
              ") values(" +
              fields.map(() => "?").join(",") +
              ")",
          )
          .run(...Object.values(values)).changes === 1
      );
    return (
      db
        .prepare(
          "update gifts set " +
            fields.map((k) => k + "=?").join(",") +
            " where id=? and archived=0",
        )
        .run(...Object.values(values), id).changes === 1
    );
  }
  const table = service().from("ij_gifts");
  const mutation =
    id === null
      ? table.insert(values)
      : table.update(values).eq("id", id).eq("archived", false);
  const { data, error } = await mutation.select("id");
  if (error?.code === "23505") return false;
  if (error) throw error;
  return data.length === 1;
}
export async function giftArtwork(id: number, version: string) {
  if (local) {
    const row = localDB()
      .prepare(
        "select artwork from gifts where id=? and picture=? and archived=0",
      )
      .get(id, version);
    return row?.artwork as string | undefined;
  }
  const { data, error } = await service()
    .from("ij_gifts")
    .select("artwork")
    .eq("id", id)
    .eq("picture", version)
    .eq("archived", false)
    .maybeSingle();
  if (error) throw error;
  return data?.artwork as string | undefined;
}
export async function archiveGift(id: number) {
  if (local)
    return (
      localDB()
        .prepare(
          "update gifts set archived=1,artwork=null,picture=null where id=? and state='disponível' and archived=0",
        )
        .run(id).changes === 1
    );
  const { data, error } = await service()
    .from("ij_gifts")
    .update({ archived: true, picture: null, artwork: null })
    .eq("id", id)
    .eq("state", "disponível")
    .eq("archived", false)
    .select("id");
  if (error) throw error;
  return data.length === 1;
}
export async function change(
  id: number,
  state: Gift["state"],
  guest: string | null,
  previous: Gift["state"],
  expectedGuest?: string,
  method?: Method,
) {
  if (local)
    return (
      localDB()
        .prepare(
          "update gifts set state=?,guest=?,method=case when ? then method else ? end where id=? and archived=0 and state=? and guest is ?",
        )
        .run(
          state,
          guest,
          Number(state === "presenteado"),
          method ?? null,
          id,
          previous,
          expectedGuest ?? null,
        ).changes === 1
    );
  const update = service()
    .from("ij_gifts")
    .update({
      state,
      guest,
      ...(state === "presenteado" ? {} : { method: method ?? null }),
    })
    .eq("id", id)
    .eq("state", previous)
    .eq("archived", false);
  if (expectedGuest) update.eq("guest", expectedGuest);
  const { data, error } = await update.select("id");
  if (error) throw error;
  return data.length === 1;
}
export async function savePhoto(guest: string, image: Buffer) {
  const id = randomUUID();
  if (local) {
    localDB().prepare("insert into photos values(?,?,?)").run(id, guest, image);
    return;
  }
  const db = service(),
    store = db.storage.from(bucket);
  const { error } = await store.upload(id + ".jpg", image, {
    contentType: "image/jpeg",
  });
  if (error) throw error;
  const insert = await db.from("ij_photos").insert({ id, guest });
  if (insert.error) {
    await store.remove([id + ".jpg"]);
    throw insert.error;
  }
}
export async function photos(): Promise<Photo[]> {
  if (local)
    return localDB()
      .prepare("select id,guest from photos")
      .all()
      .map((row) => ({ ...row })) as Photo[];
  const db = service(),
    all: Photo[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db
      .from("ij_photos")
      .select("id,guest")
      .order("id")
      .range(offset, offset + 499);
    if (error) throw error;
    all.push(...data);
    if (data.length < 500) return all;
  }
}
export async function photo(id: string) {
  if (local)
    return localDB().prepare("select image from photos where id=?").get(id)
      ?.image as Uint8Array | undefined;
  const { data, error } = await service()
    .storage.from(bucket)
    .download(id + ".jpg");
  if (error) throw error;
  return new Uint8Array(await data.arrayBuffer());
}
export async function erase(id: string) {
  if (local)
    return (
      localDB().prepare("delete from photos where id=?").run(id).changes === 1
    );
  const db = service();
  const { error } = await db.storage.from(bucket).remove([id + ".jpg"]);
  if (error) throw error;
  const deletion = await db.from("ij_photos").delete().eq("id", id);
  return !deletion.error;
}
