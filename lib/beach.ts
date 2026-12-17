import { z } from "zod";
export const beachSlug = "eremilson-e-carlos";
export const arrivals = {
  morning: "Pela manhã, para aproveitar a piscina e a praia.",
  start: "Às 13h, para o início da festa.",
  undecided: "Ainda vou decidir.",
};
export const answers = z.object({
  arrival: z.enum(["morning", "start", "undecided"]),
  guess: z.string().trim().max(400).default(""),
});
export type Answers = z.infer<typeof answers>;
