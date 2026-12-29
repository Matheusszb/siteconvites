import type { NextConfig } from "next";
import { readdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
// Record actual route files and their media at dev startup / production build.
const catalog: Record<string, string[]> = {};
for (const slug of readdirSync("app/c")) {
  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    !existsSync("app/c/" + slug + "/page.tsx")
  )
    continue;
  const folder = "public/convites/" + slug;
  catalog[slug] = existsSync(folder)
    ? readdirSync(folder)
        .filter((n) => /\.(mp3|mp4|webp)$/i.test(n))
        .sort()
    : [];
}
const file = "lib/catalog.json",
  json = JSON.stringify(catalog, null, 2) + "\n";
if (
  !existsSync(file) ||
  readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== json
)
  writeFileSync(file, json);
const config: NextConfig = {
  env: {
    // Expose only the chosen mode. A partial Turnstile configuration must
    // never silently select a different verifier.
    NEXT_PUBLIC_RSVP_BOTID:
      process.env.VERCEL === "1" &&
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      !process.env.TURNSTILE_SECRET_KEY
        ? "1"
        : "0",
  },
  poweredByHeader: false,
  devIndicators: false,
  // A abertura é servida diretamente por public e não precisa acompanhar as funções.
  outputFileTracingExcludes: {
    "/*": ["./public/convites/jamyle/entrada/**/*"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
          },
        ],
      },
    ];
  },
};
export default config;
