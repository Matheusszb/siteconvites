import { z } from "zod";
import { wedding } from "@/app/c/gleidson-e-irene/details";

export const weddingAnswers = z.object({
  attendance: z.boolean(),
  message: z.string().trim().max(1000).default(""),
});
export function weddingWhatsApp(
  names: string[],
  attendance: boolean,
  message: string,
  code: string,
  phone = "",
) {
  const text = [
    `Olá, ${wedding.names.join(" e ")}!`,
    `Casamento: ${wedding.dateLabel}, às ${wedding.ceremony.time}.`,
    `Nome: ${names[0]}`,
    ...(phone ? [`Contato: ${phone}`] : []),
    `Presença: ${attendance ? "Sim, estarei presente!" : "Infelizmente, não poderei comparecer."}`,
    ...(attendance
      ? [
          `Total de pessoas: ${names.length}`,
          `Acompanhantes: ${names.slice(1).join(", ") || "Nenhum"}`,
        ]
      : []),
    ...(message ? [`Mensagem aos noivos: ${message}`] : []),
    `Código de confirmação: ${code}`,
  ].join("\n");
  return `https://wa.me/${wedding.whatsapp}?text=${encodeURIComponent(text)}`;
}
