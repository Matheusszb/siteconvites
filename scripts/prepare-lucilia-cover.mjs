import { createServer } from "node:http";
import { readFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

export async function prepareLuciliaCover() {
  const output = "public/convites/lucilia-e-pedro-henrique";
  const resources = new Map([
    ["/", ["scripts/design/lucilia-capa.html", "text/html; charset=utf-8"]],
    ["/photo.webp", [`${output}/ensaio.webp`, "image/webp"]],
    ["/paper.webp", [`${output}/fundo-capa-casal-v2.webp`, "image/webp"]],
    [
      "/vibes.woff2",
      [
        "node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2",
        "font/woff2",
      ],
    ],
    [
      "/serif.woff2",
      [
        "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
        "font/woff2",
      ],
    ],
    [
      "/italic.woff2",
      [
        "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2",
        "font/woff2",
      ],
    ],
  ]);
  const server = createServer(async (req, res) => {
    const resource = resources.get(
      new URL(req.url, "http://127.0.0.1").pathname,
    );
    if (!resource) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      const bytes = await readFile(resource[0]);
      res.writeHead(200, { "Content-Type": resource[1] });
      res.end(bytes);
    } catch {
      res.writeHead(500);
      res.end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await page.goto(`http://127.0.0.1:${server.address().port}`, {
      waitUntil: "networkidle",
    });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await page
      .locator(".cover")
      .screenshot({
        path: `${output}/capa-casal-v2.jpg`,
        type: "jpeg",
        quality: 95,
      });
    await page.setViewportSize({ width: 1080, height: 1080 });
    await page.evaluate(() => {
      document.body.dataset.format = "square";
    });
    const square = await page.locator(".cover").screenshot({ type: "png" });
    await sharp(square)
      .webp({ quality: 93 })
      .toFile(`${output}/capa-casal-v2.webp`);
    await copyFile(`${output}/capa-casal-v2.webp`, `${output}/modelo.webp`);
    await copyFile(
      `${output}/capa-casal-v2.jpg`,
      `${output}/compartilhamento.jpg`,
    );
    console.log(
      "Capa com a fotografia original: 1200 × 630 (WhatsApp/painel) e 1080 × 1080 (galeria).",
    );
  } finally {
    await browser.close();
    await new Promise((done) => server.close(done));
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  await prepareLuciliaCover();
