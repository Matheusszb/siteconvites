import { z } from "zod";
export const site = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mtsconvites.vercel.app"
).replace(/\/$/, "");
export const zone = "America/Sao_Paulo";
export function date(s: string, time = false) {
  return new Date(s).toLocaleString("pt-BR", {
    timeZone: zone,
    dateStyle: "short",
    ...(time ? { timeStyle: "short" } : {}),
  });
}
export function local(s: string) {
  return new Date(new Date(s).getTime() - 10800000).toISOString().slice(0, 16);
}
export const digits = (s: string) => s.replace(/\D/g, "");
export const commercialWhatsApp = digits(
  process.env.NEXT_PUBLIC_COMMERCIAL_WHATSAPP?.trim() || "32984821127",
).replace(/^55(?=\d{10,11}$)/, "");
// Strip dialing prefixes before formatting. A national DDD can itself be 55.
function nationalNumber(s: string) {
  const n = digits(s);
  if (/^55\d{10,11}$/.test(n)) return n.slice(2);
  if (s.trimStart().startsWith("+")) return "+" + n;
  return n.replace(/^0(?=[1-9]\d{9,10}$)/, "");
}
export const mask = (s: string) => {
  const n = nationalNumber(s);
  if (n.startsWith("+")) return n;
  return n.length <= 2
    ? n
    : "(" +
        n.slice(0, 2) +
        ") " +
        n.slice(2).replace(/^(\d{4,5})(\d{4})$/, "$1-$2");
};
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9() .-]+$/)
  .transform(nationalNumber)
  .refine(
    (n) =>
      /^(?:1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])(?:9\d{8}|[2-5]\d{7})$/.test(
        n,
      ) && !/^(\d)\1+$/.test(n),
  );
export const name = z
  .string()
  .trim()
  .overwrite((s) => s.replace(/\s+/gu, " "))
  .min(2)
  .max(120)
  .regex(/^\p{L}[\p{L}\p{M} .’'-]+$/u);
export const group = z.object({
  names: z.array(name).min(1).max(200),
  tel: phone,
  request_key: z.uuid(),
});
export const guestAge = z.number().int().min(0).max(2147483647);
export const ageInput = z
  .string()
  .trim()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(guestAge);

const field = (n: number) => z.string().trim().min(2).max(n);
const instant = z
  .string()
  .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/)
  .transform((s) => s + (s.length === 16 ? ":00" : "") + "-03:00")
  .pipe(z.iso.datetime({ offset: true }));
export const eventInput = z.object({
  id: z.uuid().optional(),
  updated_at: z.iso.datetime({ offset: true }).optional(),
  title: field(140),
  kind: field(80),
  hosts: field(240),
  venue: field(180),
  address: field(350),
  starts_at: instant,
  deadline: instant,
  expires_at: z
    .union([z.literal("").transform(() => null), instant])
    .optional(),
  slug: field(90).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  whatsapp: z.union([
    z.literal("").transform(() => null),
    phone.transform((n) => "55" + n),
  ]),
  per_group: z.coerce.number().int().min(1).max(200),
  capacity: z.union([
    z.literal("").transform(() => null),
    z.coerce.number().int().positive().max(2147483647),
  ]),
  status: z.enum(["draft", "active", "disabled", "archived"]),
  accepting: z
    .string()
    .optional()
    .transform((v) => v === "on"),
});
export type EventRow = Omit<z.infer<typeof eventInput>, "id" | "updated_at"> & {
  id: string;
  updated_at: string;
};
export type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  active: boolean;
};
export type Submission = {
  attendance?: boolean | null;
  message?: string | null;
  arrival?: import("./beach").Answers["arrival"] | null;
  guess?: string | null;
  id: string;
  event_id: string;
  contact: string;
  phone: string;
  quantity: number;
  status: string;
  created_at: string;
};
export type Guest = {
  age?: number | null;
  category?: "adult" | "child" | null;
  id: string;
  submission_id: string;
  name: string;
  status: string;
  attended: boolean;
  position: number;
};
export function expired(e: Pick<EventRow, "expires_at">, now = Date.now()) {
  return Boolean(e.expires_at && Date.parse(e.expires_at) <= now);
}
export function accepting(
  e: Pick<EventRow, "accepting" | "deadline" | "expires_at">,
  now = Date.now(),
) {
  // The administrator chooses the last permitted second (Brasília).
  return e.accepting && !expired(e, now) && now < Date.parse(e.deadline) + 1000;
}
export const labels = {
  active: "Ativo",
  draft: "Rascunho",
  archived: "Arquivado",
  disabled: "Desativado",
};

export type Result = {
  error?: string;
  message?: string;
  url?: string;
  code?: string;
  names?: string[];
};
