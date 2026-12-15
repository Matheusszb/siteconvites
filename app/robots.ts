import { site } from "@/lib/model";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/painel", "/c/", "/previa/", "/nova-senha"],
    },
    sitemap: site + "/sitemap.xml",
  };
}
