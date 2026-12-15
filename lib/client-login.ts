import { z } from "zod";

// Supabase Auth accepts email or phone for password sign-in. Reserve a
// non-deliverable namespace for local usernames and never send mail to it.
const suffix = "@login.mtsarts.invalid";
export const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9_-]{2,31}$/);
export const contactEmail = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email())
  .refine((value) => !value.endsWith(suffix));
export const userAddress = username.transform((value) => value + suffix);
export const loginAddress = z.union([contactEmail, userAddress]);
export const accessLabel = (email: string) =>
  email.endsWith(suffix) ? email.slice(0, -suffix.length) : email;
export const usesUsername = (email: string) => email.endsWith(suffix);
export const newPassword = z
  .string()
  .min(12)
  .max(128)
  .refine((s) => s.trim().length >= 12);
