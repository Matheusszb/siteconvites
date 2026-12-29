import { z } from "zod";
export const slug = "jamyle";
export const initialPixKey = "21964792364";
export const asset = (id: string) => "/convites/jamyle/" + id + ".webp";
export const initialPhotos = ["foto1", "foto2", "foto3", "foto4", "foto5"];
const photo = z.string().regex(/^(foto[1-5]|[a-f0-9-]{36}\.(jpeg|webp|png))$/);
const field = (max: number) =>
  z
    .string()
    .trim()
    .min(2)
    .max(max)
    .refine((value) => !value.includes("\n"));
const location = field(15).regex(/[a-zA-Z]/);
export const settings = z.object({
  gallery: z.array(photo).max(30).default(initialPhotos),
  music: z
    .string()
    .regex(/^[a-f0-9-]{36}\.mp3$/)
    .nullable()
    .default(null),
  gifts: z
    .array(
      z.object({
        name: field(90),
        image: photo,
        price: z.number().positive().max(999999),
        link: z.union([
          z.literal(""),
          z.url({ protocol: /^https$/ }).max(1000),
        ]),
      }),
    )
    .max(40)
    .default([]),
  pix: z
    .object({
      key: z
        .string()
        .trim()
        .max(77)
        .regex(
          /^(?:\d{11}|\d{14}|\+55\d{10,11}|[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/,
        ),
      receiver: field(25)
        .regex(/[a-zA-Z]/)
        .or(z.literal("")),
      city: location.or(z.literal("")),
    })
    .refine(({ receiver, city }) => Boolean(receiver) === Boolean(city))
    .nullable()
    .default({ key: initialPixKey, receiver: "", city: "" }),
});
export type Settings = z.infer<typeof settings>;
export type Pix = NonNullable<Settings["pix"]>;
export type Details = {
  id: string;
  at: string;
  venue: string;
  address: string;
  limit: number;
  closed: boolean;
  preview: boolean;
};
export const base = settings.parse({});
