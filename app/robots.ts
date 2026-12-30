import { site } from "@/lib/model";
import { invitationSharePath } from "@/lib/invitation-share";
import { event as nina } from "@/app/c/nina/details";

export default function robots() {
  const disallow = ["/admin", "/painel", "/c/", "/previa/", "/nova-senha"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      {
        userAgent: ["WhatsApp", "facebookexternalhit"],
        allow: [
          "/",
          `/c/${nina.slug}$`,
          invitationSharePath(nina.slug) + "$",
          "/c/jamyle$",
          "/c/jamyle?v=las-vegas$",
          invitationSharePath("jamyle") + "$",
        ],
        disallow,
      },
    ],
    sitemap: site + "/sitemap.xml",
  };
}
