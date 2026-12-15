import { date, mask, EventRow } from "./model";
export function whatsapp(
  e: Pick<EventRow, "whatsapp" | "kind" | "hosts" | "starts_at">,
  names: string[],
  tel: string,
) {
  if (!e.whatsapp) return;
  const message = [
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
