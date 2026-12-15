import type { Profile } from "./model";
import { accessLabel, usesUsername } from "./client-login";
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
export function weddingMembers(profiles: Profile[]) {
  const active = profiles.filter((p) => p.active);
  const together = new Set([
    "valeriaethiago",
    "valeriaetiago",
    "valeriathiago",
    "valeriatiago",
    "valeriaethiagocasamento",
    "valeriaetiagocasamento",
  ]);
  const combined = active.filter(
    (p) =>
      together.has(normalize(p.name)) ||
      (usesUsername(p.email) && together.has(normalize(accessLabel(p.email)))),
  );
  const valeria = active.filter(
    (p) => normalize(p.name.split(/\s+/)[0]) === "valeria",
  );
  const thiago = active.filter((p) =>
    ["thiago", "tiago"].includes(normalize(p.name.split(/\s+/)[0])),
  );
  if (combined.length > 1 || valeria.length > 1 || thiago.length > 1) return [];
  const selected = [...combined, ...valeria, ...thiago];
  if (!combined.length && (!valeria.length || !thiago.length)) return [];
  return [...new Set(selected.map((p) => p.id))];
}
