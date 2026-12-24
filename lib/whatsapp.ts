import { date, mask, EventRow } from "./model";
import { event as moises } from "@/convites/aniversariomoises/config";
export function whatsapp(
  e: Pick<EventRow, "whatsapp" | "kind" | "hosts" | "starts_at"> & {
    slug?: string;
  },
  names: string[],
  tel: string,
) {
  if (!e.whatsapp) return;
  const message =
    e.slug === "ana-carolina"
      ? [
          `Olá! Confirmo minha presença nos 15 anos da Ana Carolina, no dia ${date(e.starts_at)}.`,
          "Nome: " + names[0],
          "Telefone: " + mask(tel),
          "Quantidade de pessoas: " + names.length,
          "Acompanhantes: " +
            (names.slice(1).join(", ") || "Sem acompanhantes"),
        ].join("\n\n")
      : e.slug === moises.slug
        ? [
            `Olá, Moisés! Confirmo minha presença no seu aniversário de ${moises.age} anos.`,
            "Nome: " + names[0],
            "Quantidade de pessoas: " + names.length,
            ...(names.length > 1
              ? ["Acompanhantes: " + names.slice(1).join(", ")]
              : []),
          ].join("\n\n")
        : e.slug === "valeria-e-thiago"
          ? [
              "Olá, Valéria e Thiago!",
              "Gostaria de confirmar " +
                (names.length === 1 ? "minha" : "nossa") +
                " presença no casamento de vocês.",
              "*CONFIRMAÇÃO DE PRESENÇA*",
              "Data: " + date(e.starts_at),
              "Quantidade de pessoas: " + names.length,
              "*Convidados:*",
              names.map((n, i) => i + 1 + ". " + n).join("\n"),
              "Telefone do responsável: " + mask(tel) + ".",
              "Estamos felizes em compartilhar esse momento especial com vocês!",
            ].join("\n\n")
          : [
              "Olá! Gostaria de confirmar " +
                (names.length === 1 ? "minha" : "nossa") +
                " presença no evento " +
                e.kind +
                " de " +
                e.hosts +
                ".",
              "*CONFIRMAÇÃO DE PRESENÇA*",
              "Quantidade: " +
                names.length +
                (names.length === 1 ? " pessoa." : " pessoas."),
              "Convidados:\n" +
                names.map((n, i) => i + 1 + ". " + n).join("\n"),
              "Telefone do responsável: " + mask(tel) + ".",
              "Data do evento: " + date(e.starts_at) + ".",
            ].join("\n\n");
  return "https://wa.me/" + e.whatsapp + "?text=" + encodeURIComponent(message);
}
