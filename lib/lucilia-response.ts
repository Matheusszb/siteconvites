import { z } from "zod";
import { group } from "./model";
import { gifts, luciliaNote } from "./lucilia-gifts";
export const luciliaAnswers = z.object({
  attendance: z.boolean(),
  message: z.string().trim().max(1000).default(""),
  giftChoice: z.enum(["", "later", "none", "planned", "given"]).default(""),
  giftId: z.string().max(40).default(""),
  categories: z
    .array(z.enum(["adult", "child"]))
    .min(1)
    .max(200),
});
export const luciliaResponse = group
  .extend(luciliaAnswers.shape)
  .superRefine((d, c) => {
    const choosing = d.giftChoice === "planned" || d.giftChoice === "given";
    if (
      (choosing && !gifts.some((gift) => gift.id === d.giftId)) ||
      (!choosing && d.giftId)
    )
      c.addIssue({
        code: "custom",
        path: ["giftId"],
        message: "Selecione um presente válido para sua resposta.",
      });
    if (luciliaNote(d).length > 1000)
      c.addIssue({
        code: "custom",
        path: ["message"],
        message: "A mensagem e o presente devem somar até 1.000 caracteres.",
      });
    if (d.names.length !== d.categories.length)
      c.addIssue({
        code: "custom",
        path: ["categories"],
        message: "Confira os nomes de todos os convidados.",
      });
    if (d.categories[0] !== "adult")
      c.addIssue({
        code: "custom",
        path: ["categories"],
        message: "O responsável deve ser um adulto.",
      });
    if (!d.attendance && d.names.length !== 1)
      c.addIssue({
        code: "custom",
        path: ["names"],
        message: "Para recusar, informe apenas o responsável.",
      });
  });
