import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { event } from "./details";
function local(path: string) {
  return /^\/convites\/yasmin\/[\w.-]+$/.test(path) &&
    !path.includes("..") &&
    existsSync(join(process.cwd(), "public", path))
    ? path
    : null;
}
export const media = () => ({
  video: local(event.video),
  music: local(event.music),
});
