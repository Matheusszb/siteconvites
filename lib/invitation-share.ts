import lucilia from "@/app/c/lucilia-e-pedro-henrique/share.json";
import { event as nina } from "@/app/c/nina/details";

export function invitationSharePath(slug: string) {
  const path = "/c/" + slug;
  if (slug === "jamyle") return revisedSharePath(path, "letreiro-15");
  if (slug === nina.slug) return revisedSharePath(path, "15anos");
  return slug === lucilia.slug ? `${path}?v=${lucilia.revision}` : path;
}
export function revisedSharePath(path: string, revision?: string) {
  return revision
    ? `${path}${path.includes("?") ? "&" : "?"}v=${encodeURIComponent(revision)}`
    : path;
}
