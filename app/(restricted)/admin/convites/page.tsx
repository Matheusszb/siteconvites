import { event as moises } from "@/convites/aniversariomoises/config";
import { slug, proof } from "@/app/c/valeria-e-thiago/details";
import {
  couple,
  proof as ceremony,
  slug as anaJoao,
} from "@/app/c/ana-laura-e-joao-victor/details";
import { redirect } from "next/navigation";
import { access, rows } from "@/lib/db";
import { pages } from "@/lib/registry";
import { invitationEntries, invitationDesigns } from "@/lib/admin-invitations";
import Link from "next/link";
import Edit from "./Edit";
import Share from "@/app/modelos/Share";
import InvitationCard from "./InvitationCard";
import s from "./invitations.module.css";
import { slug as melinda, WHATSAPP_RESPONSAVEL } from "@/app/c/melinda/details";
import { event as yasmin } from "@/app/c/yasmin/details";
import { event as anaCarolina } from "@/app/c/ana-carolina/details";
import { event as nina } from "@/app/c/nina/details";
export const metadata = { title: "Convites" };
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ novo?: string }>;
}) {
  await access(true);
  const { novo } = await searchParams;
  if (novo) {
    if (pages.includes(novo)) {
      const existing = (await rows("events")).find((e) => e.slug === novo);
      if (existing) redirect("/admin/convites/" + existing.id);
    }
    const design = invitationDesigns.find((item) => item.slug === novo);
    return (
      <>
        <header>
          <h1>Novo convite</h1>
          <Link href="/admin/convites">Voltar</Link>
        </header>
        <Edit
          defaults={
            novo === nina.slug ? nina : novo === anaCarolina.slug
              ? {
                  slug: anaCarolina.slug,
                  title: `${anaCarolina.name} · 15 anos`,
                  hosts: anaCarolina.name,
                  kind: "15 anos",
                  starts_at: anaCarolina.starts_at,
                  venue: anaCarolina.venue,
                  address: anaCarolina.address,
                  whatsapp: anaCarolina.whatsapp,
                  per_group: anaCarolina.groupLimit,
                }
              : novo === yasmin.slug
                ? {
                    slug: yasmin.slug,
                    title: `${yasmin.name} · 15 anos`,
                    hosts: yasmin.name,
                    kind: "15 anos",
                    starts_at: yasmin.starts_at,
                    deadline: yasmin.deadline,
                    venue: yasmin.venue,
                    address: yasmin.address,
                    whatsapp: yasmin.whatsapp,
                    per_group: yasmin.groupLimit,
                  }
                : novo === melinda
                  ? {
                      slug: melinda,
                      title: "Melinda · 4 anos",
                      hosts: "Melinda",
                      kind: "Aniversário",
                      starts_at: "2027-01-11T19:00:00-03:00",
                      venue: "Dream Magic",
                      address: "Rua 456, 201",
                      whatsapp: WHATSAPP_RESPONSAVEL,
                      per_group: 20,
                    }
                  : novo === moises.slug
                    ? {
                        title: `${moises.name} · ${moises.age} anos`,
                        hosts: moises.name,
                        kind: "Aniversário",
                        slug: moises.slug,
                        venue: moises.venue,
                        address: moises.address,
                        whatsapp: moises.whatsapp,
                        per_group: moises.groupLimit,
                      }
                    : novo === anaJoao
                      ? {
                          ...ceremony,
                          slug: anaJoao,
                          title: couple,
                          kind: "Casamento",
                          hosts: couple,
                          // The schema requires a deadline even though Casar.com handles this wedding's RSVP.
                          deadline: ceremony.starts_at,
                          per_group: 20,
                        }
                      : novo === slug
                        ? {
                            ...proof,
                            title: "Valéria & Thiago",
                            kind: "Casamento",
                            hosts: "Valéria & Thiago",
                          }
                        : design
                          ? {
                              slug: design.slug,
                              title: design.title,
                              hosts: "",
                              kind: "",
                              venue: "",
                              address: "",
                              per_group: 20,
                            }
                          : undefined
          }
        />
      </>
    );
  }
  const [events, members, profiles] = await Promise.all([
    rows("events"),
    rows("event_members"),
    rows("profiles"),
  ]);
  const names = new Map(profiles.map((profile) => [profile.id, profile.name]));
  return (
    <>
      <header>
        <h1>Convites</h1>
        <Link className="btn" href="?novo=1">
          + Novo convite
        </Link>
      </header>
      <section className="box">
        <h2>Catálogo de modelos</h2>
        <p>
          Abra o catálogo ou compartilhe o link para apresentar os modelos
          disponíveis.
        </p>
        <Share admin />
      </section>
      <div className={s.list}>
        {invitationEntries(events).map(({ design, event }) => (
          <InvitationCard
            key={design.slug}
            design={design}
            event={event}
            owners={
              event
                ? members
                    .filter((member) => member.event_id === event.id)
                    .map(
                      (member) =>
                        names.get(member.user_id) || "Responsável cadastrado",
                    )
                : []
            }
          />
        ))}
      </div>
    </>
  );
}
