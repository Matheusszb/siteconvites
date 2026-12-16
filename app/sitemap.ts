import { site } from "@/lib/model";
export default function sitemap() {
  return [{ url: site + "/" }, { url: site + "/modelos" }];
}
