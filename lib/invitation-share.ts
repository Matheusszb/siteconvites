import lucilia from "@/app/c/lucilia-e-pedro-henrique/share.json";

export function invitationSharePath(slug: string) {
  const path = "/c/" + slug;
  return slug === lucilia.slug ? `${path}?v=${lucilia.revision}` : path;
}
export function revisedSharePath(path: string, revision?: string) {
  return revision
    ? `${path}${path.includes("?") ? "&" : "?"}v=${encodeURIComponent(revision)}`
    : path;
}
