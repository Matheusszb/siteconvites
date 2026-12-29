import { access } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { slug } from "../settings";
import { readSettings, publicMedia } from "../data";
import Editor from "./Editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel de Jamyle" };
export default async function Page() {
  const { db } = await access(true);
  const { data, error } = await db
    .from("events")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  const config = await readSettings(data.id);
  return (
    <div className="ui">
      <main className="stack mx-auto max-w-4xl px-5 py-10">
        <h1>Jamyle • 15 anos</h1>
        <nav className="actions">
          <Link className="btn" href={"/admin/convites/" + data.id}>
            Evento e endereço
          </Link>
          <Link
            className="btn"
            href={"/painel/eventos/" + data.id + "/convidados"}
          >
            Convidados e PDF
          </Link>
          <Link
            className="btn light"
            target="_blank"
            href="/c/jamyle?preview=1"
          >
            Prévia
          </Link>
          <Link href="/admin">Voltar ao painel</Link>
        </nav>
        <Editor id={data.id} initial={config} urls={publicMedia(config)} />
      </main>
    </div>
  );
}
