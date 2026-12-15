import { date, mask, EventRow } from "./model";
export function whatsapp(
  e: Pick<EventRow, "whatsapp" | "kind" | "hosts" | "starts_at"> & {
    slug?: string;
  },
  names: string[],
  tel: string,
) {
  if (!e.whatsapp) return;
  const message =
    e.slug === "valeria-e-thiago"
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
          "Convidados:\n" + names.map((n, i) => i + 1 + ". " + n).join("\n"),
          "Telefone do responsável: " + mask(tel) + ".",
          "Data do evento: " + date(e.starts_at) + ".",
        ].join("\n\n");
  return "https://wa.me/" + e.whatsapp + "?text=" + encodeURIComponent(message);
}
