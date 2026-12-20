export function canonicalModelPath(pathname: string) {
  const match = /^\/modelos\/([^/]+)\/?$/.exec(pathname);
  if (!match) return null;
  let value: string;
  try {
    value = decodeURIComponent(match[1]);
  } catch {
    return null;
  }
  // Copied links can carry invisible spacing around the identifier.
  const key = value
    .replace(/^[\s\u200B-\u200D\u2060]+|[\s\u200B-\u200D\u2060]+$/g, "")
    .toLowerCase();
  if (!/^[a-f0-9]{16}$/.test(key)) return null;
  const path = "/modelos/" + key;
  return path === pathname ? null : path;
}
