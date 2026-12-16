"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  Feather,
  Clapperboard,
  UsersRound,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
} from "lucide-react";
import Brand from "./Brand";
import { motion, useReducedMotion } from "motion/react";
import { commercialWhatsApp, phone } from "@/lib/model";
const items = [
  {
    nav: "Início",
    icon: Feather,
    title: "Design exclusivo",
    description:
      "Convites digitais sob medida, com a identidade e a história do seu evento.",
    image: "/atelie.webp",
    heading: "Convites digitais",
    em: "personalizados.",
    text: "Uma abertura cinematográfica para o seu evento e um painel exclusivo para acompanhar cada confirmação.",
  },
  {
    nav: "Experiência",
    icon: Clapperboard,
    title: "Abertura cinematográfica",
    description:
      "Um vídeo de abertura personalizado para receber seus convidados.",
    image: "/cetim.webp",
    heading: "Uma abertura",
    em: "cinematográfica.",
    text: "Ao tocar na capa, seu convidado assiste a um vídeo feito para o evento. Em seguida, pode ver o endereço, traçar a rota e confirmar presença.",
  },
  {
    nav: "Painel do cliente",
    icon: UsersRound,
    title: "Painel do cliente",
    description:
      "Acompanhe as confirmações e organize sua lista de convidados.",
    image: "/azul.webp",
    heading: "Sua lista de",
    em: "convidados.",
    text: "Acompanhe as confirmações pelo celular, confira quem chegou e exporte a lista em PDF ou Excel. Você também pode dividir o acesso com outros responsáveis.",
  },
];
function WhatsApp() {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.52 3.45A11.86 11.86 0 0 0 1.87 17.76L.2 23.85l6.23-1.63A11.86 11.86 0 0 0 20.52 3.45ZM12.12 21.8a9.86 9.86 0 0 1-5.04-1.38l-.36-.21-3.69.97.99-3.59-.24-.38a9.86 9.86 0 1 1 8.34 4.59Zm5.4-7.38c-.29-.15-1.75-.87-2.02-.96-.27-.1-.47-.15-.67.15-.2.29-.76.96-.94 1.16-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.77-1.65-2.06-.18-.3-.02-.46.13-.61.13-.13.3-.34.44-.52.15-.17.2-.29.3-.49.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.29-1.04 1.01-1.04 2.47 0 1.45 1.07 2.86 1.21 3.06.15.2 2.09 3.19 5.06 4.48.71.3 1.26.49 1.69.63.71.22 1.35.19 1.86.12.57-.09 1.76-.72 2.01-1.42.24-.69.24-1.28.17-1.4-.08-.12-.28-.2-.57-.35Z" />
    </svg>
  );
}
export default function Home() {
  const [idx, set] = useState(0),
    reduced = useReducedMotion(),
    ref = useRef<HTMLDialogElement>(null);
  const item = items[idx];
  const contact = (
    <>
      <WhatsApp />
      Falar pelo WhatsApp
    </>
  );
  function change(i: number) {
    set(i);
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }
  return (
    <main className="home">
      <div className="stage">
        <motion.div
          key={item.image}
          className="photo"
          initial={idx && !reduced ? { opacity: 0.45 } : false}
          animate={{ opacity: 1 }}
          style={{ backgroundImage: "url(" + item.image + ")" }}
        />
        <header>
          <Brand />
          <nav aria-label="Apresentação">
            {items.map((x, i) => (
              <button
                key={x.nav}
                onClick={() => change(i)}
                aria-pressed={idx === i}
              >
                {x.nav}
              </button>
            ))}
            <a href="/modelos">Modelos criados</a>
          </nav>
          <a href="/modelos" className="mobile-models">
            Modelos
          </a>
          <Link className="customer" href="/login">
            <UserRound />
            Área do Cliente
          </Link>
        </header>
        <section className="pitch">
          <div aria-live="polite">
            <h1>
              {item.heading}
              <br />
              <em>{item.em}</em>
            </h1>
            <p>{item.text}</p>
          </div>
          <div className="calls">
            {phone.safeParse(commercialWhatsApp).success ? (
              <a
                href={
                  "https://wa.me/55" +
                  commercialWhatsApp +
                  "?text=" +
                  encodeURIComponent(
                    "Olá, MTS Arts! Gostaria de um convite digital personalizado.",
                  )
                }
                className="talk"
                target="_blank"
                rel="noreferrer"
              >
                {contact}
              </a>
            ) : (
              <button className="talk" onClick={() => ref.current?.showModal()}>
                {contact}
              </button>
            )}
            {idx === 2 ? (
              <Link className="play" href="/login">
                <UserRound />
                Entrar no painel
              </Link>
            ) : (
              <button className="play" onClick={() => change(idx + 1)}>
                <span>
                  <Play fill="currentColor" size={15} />
                </span>
                {idx ? "Conhecer painel" : "Ver experiência"}
              </button>
            )}
          </div>
        </section>
        <div className="pager">
          <button aria-label="Anterior" onClick={() => set((idx + 2) % 3)}>
            <ChevronLeft />
          </button>
          <span>0{idx + 1} &nbsp;—&nbsp; 03</span>
          <button aria-label="Próximo" onClick={() => set((idx + 1) % 3)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <section className="highlights">
        {items.map(({ title, description, icon: Icon }, i) => (
          <button key={title} onClick={() => change(i)}>
            <Icon />
            <span>
              <strong>{title}</strong>
              {description}
            </span>
          </button>
        ))}
      </section>
      <a href="/modelos" className="gallery-link">
        Modelos <em>criados</em> <ChevronRight aria-hidden />
      </a>
      <footer>
        MTS Arts Convites{" "}
        <span>Desenvolvido por Matheus de Souza Carvalho</span>
      </footer>
      <dialog ref={ref} aria-label="WhatsApp comercial">
        <button
          aria-label="Fechar"
          className="close"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <h2>WhatsApp comercial</h2>
        <p>O atendimento pelo WhatsApp ainda não está disponível.</p>
      </dialog>
    </main>
  );
}
