import { access } from "@/lib/db";
export default async function Account() {
  const { p } = await access();
  return (
    <>
      <h1>Minha conta</h1>
      <section className="box stack">
        <h2>{p.name}</h2>
        {p.email}
        <a href="/recuperar-senha">Redefinir senha</a>
      </section>
    </>
  );
}
