// Exporta as capas usando a foto ORIGINAL e as artes locais da festa.
// Rodar manualmente: node scripts/capa-melinda.mjs (Chromium do Playwright instalado).
// Use --modelo para exportar somente a miniatura quadrada da vitrine.
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const root = "public/convites/melinda/";
const data = async (path, type) =>
  `data:${type};base64,${(await readFile(path)).toString("base64")}`;
const [room, photo, bow, balloons, flowers, script, sans] = await Promise.all([
  data(root + "web/capa-salao.webp", "image/webp"),
  data(root + "melinda.webp", "image/webp"),
  data(root + "web/laco.webp", "image/webp"),
  data(root + "web/baloes.webp", "image/webp"),
  data(root + "web/flores.webp", "image/webp"),
  data(
    "node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2",
    "font/woff2",
  ),
  data(
    "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
    "font/woff2",
  ),
]);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  await page.setContent(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
    @font-face { font-family: Script; src: url('${script}') format('woff2'); font-display: block; }
    @font-face { font-family: Sans; src: url('${sans}') format('woff2'); font-weight: 200 800; font-display: block; }
    * { box-sizing: border-box; }
    body { width: 1200px; height: 630px; margin: 0; overflow: hidden; background: #f8cad9; }
    .cover { position: relative; width: 1200px; height: 630px; overflow: hidden; color: #94103f; }
    .room { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .photo { position: absolute; right: 70px; top: 8px; width: 410px; height: 615px; object-fit: contain; }
    .bow { position: absolute; left: 290px; top: 143px; width: 130px; height: auto; }
    .flowers { position: absolute; bottom: -12px; left: -16px; width: 220px; height: auto; }
    .balloons { position: absolute; right: 14px; top: 150px; width: 105px; height: auto; }
    .lettering { position: absolute; left: 55px; top: 250px; width: 600px; text-align: center; }
    h1 { margin: 0; font: 400 180px/1.05 Script, cursive; text-shadow: 0 2px 0 #fff7; }
    .age { display: flex; align-items: center; justify-content: center; gap: 22px; margin: 8px 0 0; font: 650 50px/1.35 Sans, sans-serif; }
    .age::before, .age::after { content: ''; width: 75px; height: 1px; background: #b98735; }
  </style></head><body><main class="cover" aria-label="Capa do aniversário da Melinda">
    <img class="room" src="${room}" alt="">
    <img class="balloons" src="${balloons}" alt="">
    <img class="photo" src="${photo}" alt="Melinda com vestido rosa">
    <img class="flowers" src="${flowers}" alt="">
    <img class="bow" src="${bow}" alt="">
    <div class="lettering"><h1>Melinda</h1><p class="age">4 anos</p></div>
  </main></body></html>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
  if (!process.argv.includes("--modelo")) {
    const capture = await page.screenshot();
    await sharp(capture)
      .resize(1200, 630)
      .jpeg({ quality: 92, mozjpeg: true })
      .toFile(root + "compartilhamento.jpg");
    console.log(
      "Capa exportada: " + root + "compartilhamento.jpg (1200 × 630)",
    );
  }
  await page.setViewportSize({ width: 960, height: 960 });
  await page.addStyleTag({
    content: `
    body, .cover { width: 960px; height: 960px; }
    .photo { top: 380px; right: 293px; width: 374px; height: 561px; }
    .bow { top: 24px; left: 415px; width: 130px; }
    .lettering { top: 140px; left: 30px; width: 900px; }
    h1 { font-size: 160px; }
    .age { margin-top: 0; font-size: 45px; }
    .flowers { width: 270px; }
    .balloons { right: 0; top: 320px; width: 210px; }
  `,
  });
  await sharp(await page.screenshot())
    .resize(960, 960)
    .webp({ quality: 88 })
    .toFile(root + "modelo.webp");
  console.log("Capa exportada: " + root + "modelo.webp (960 × 960)");
} finally {
  await browser.close();
}
