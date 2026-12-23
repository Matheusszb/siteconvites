import { z } from "zod";
import { group } from "./model";
export const luciliaAnswers = z.object({
  attendance: z.boolean(),
  message: z.string().trim().max(1000).default(""),
  categories: z
    .array(z.enum(["adult", "child"]))
    .min(1)
    .max(200),
});
export const luciliaResponse = group
  .extend(luciliaAnswers.shape)
  .superRefine((d, c) => {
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
