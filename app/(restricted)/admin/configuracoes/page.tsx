import { access } from "@/lib/db";
import { commercialWhatsApp, mask, phone, site } from "@/lib/model";
export const metadata = { title: "Configurações" };
export default async function Settings() {
  const { p } = await access(true);
  return (
    <>
      <h1>Configurações</h1>
      <section className="box stack">
        <h2>Plataforma</h2>
        <p>{site}</p>
        <p>Fuso horário de Brasília</p>
        <p>
          WhatsApp comercial ·{" "}
          {phone.safeParse(commercialWhatsApp).success
            ? mask(commercialWhatsApp)
            : "Número inválido"}
        </p>
        <p>
          Proteção das confirmações ·{" "}
          {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
          process.env.TURNSTILE_SECRET_KEY
            ? "Cloudflare Turnstile"
            : process.env.NEXT_PUBLIC_RSVP_BOTID === "1"
              ? "Vercel BotID básico"
              : "Pendente"}
        </p>
        <p>Configure as integrações nas variáveis de ambiente do projeto.</p>
      </section>
      <section className="box stack">
        <h2>{p.name}</h2>
        {p.email}
        <a href="/recuperar-senha">Redefinir senha</a>
      </section>
    </>
  );
}
