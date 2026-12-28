import "server-only";
import { ready, service, identity } from "@/lib/db";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  gifts,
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
 create table if not exists gifts(id integer primary key,title text unique,category integer,state text default 'disponível',guest text,method text);
 create table if not exists photos(id text primary key,guest text,image blob);
 create table if not exists answers(id text primary key,names text,phone text,attendance integer);`);
  if (
    !db
      .prepare("select 1 from pragma_table_info('gifts') where name='method'")
      .get()
  )
    db.exec("alter table gifts add column method text");
  const seed = db.prepare(
    "insert or ignore into gifts(id,title,category) values(?,?,?)",
  );
  const rename = db.prepare("update gifts set title=?,category=? where id=?");
  for (const g of gifts) {
    seed.run(g.id, g.title, g.category);
    rename.run(g.title, g.category, g.id);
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
export async function listGifts(admin = false): Promise<Gift[]> {
  const fields = "id,title,category,state" + (admin ? ",guest,method" : "");
  if (local)
    return localDB()
      .prepare("select " + fields + " from gifts order by id")
      .all()
      .map((row) => ({ ...row })) as Gift[];
  const { data, error } = await service()
    .from("ij_gifts")
    .select(fields)
    .order("id");
  if (error) throw error;
  return data as unknown as Gift[];
}
export async function add(title: string, category: number) {
  if (local)
    return (
      localDB()
        .prepare("insert or ignore into gifts(title,category) values(?,?)")
        .run(title, category).changes === 1
    );
  const { error } = await service()
    .from("ij_gifts")
    .insert({ title, category });
  return !error;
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
          "update gifts set state=?,guest=?,method=case when ? then method else ? end where id=? and state=? and guest is ?",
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
    .eq("state", previous);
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
