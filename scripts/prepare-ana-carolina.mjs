// Otimiza somente as imagens fornecidas; os arquivos originais são preservados.
import sharp from "sharp";
import {
  mkdir,
  readdir,
  writeFile,
  readFile,
  copyFile,
} from "node:fs/promises";
import { chromium } from "@playwright/test";

const source = "convites/ana carolina/";
const target = "public/convites/ana-carolina/";
await mkdir(target, { recursive: true });
await mkdir("app/c/ana-carolina", { recursive: true });
const names = {
  "Envelope rosé com monograma dourado-1.png": ["envelope", 941],
  "Convite elegante em envelope rosé-2.png": ["envelope-aberto", 941],
  "Canto floral elegante com rosas e pérolas-3.png": ["flores", 640],
  "Castelo encantado sob lua rosada-4.png": ["castelo-noite", 941],
  "Salão real encantado com lustres dourados-5.png": ["salao", 1440],
  "Princesa em rosa na escadaria dourada-6.png": ["princesa", 941],
  "Castelo encantado ao pôr do sol-7.png": ["castelo", 1672],
  "Rosa encantada sob redoma dourada-8.png": ["rosa", 600],
  "Tiara dourada com cristais rosas e pérolas-9.png": ["coroa", 450],
  "Moldura dourada barroca com rosas-10.png": ["moldura", 1000],
};
const sizes = {};
for (const [file, [name, width]] of Object.entries(names)) {
  let image = sharp(source + file);
  if ((await image.metadata()).hasAlpha) image = image.trim({ threshold: 8 });
  await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95 })
    .toFile(target + name + ".webp");
  const meta = await sharp(target + name + ".webp").metadata();
  sizes[name] = [meta.width, meta.height];
}
await sharp(target + "princesa.webp")
  .resize(600)
  .webp({ quality: 85 })
  .toFile(target + "princesa-mobile.webp");
await writeFile(
  "app/c/ana-carolina/artwork.json",
  JSON.stringify(sizes, null, 2) + "\n",
);
// Música somente quando fornecida pelo responsável na pasta deste convite.
const files = await readdir(source);
const music = files.find((file) => /^musica\.(mp3|m4a|ogg)$/i.test(file));
if (music) await copyFile(source + music, target + music);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  const data = async (file, mime = "image/webp") =>
    `data:${mime};base64,${(await readFile(file)).toString("base64")}`;
  const [portrait, flowers, crown, font] = await Promise.all([
    data(target + "princesa.webp"),
    data(target + "flores.webp"),
    data(target + "coroa.webp"),
    data(
      "node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2",
      "font/woff2",
    ),
  ]);
  await page.setContent(
    `<html><head><style>@font-face{font-family:Script;src:url('${font}')}*{box-sizing:border-box}body{margin:0;background:#fff9f2;color:#72434a;width:1200px;height:630px;overflow:hidden}.copy{position:absolute;left:24px;top:130px;width:750px;text-align:center}.crown{width:116px;height:58px;object-fit:contain}h1{font:400 108px/1.4 Script;margin:8px 0 0}.age{font:20px Georgia;letter-spacing:6px;color:#947136;margin:2px 0 29px}.phrase{font:italic 25px Georgia}.portrait{position:absolute;right:40px;top:36px;width:365px;height:570px;object-fit:cover;border-radius:190px 190px 0 0;border:1px solid #b58c48;padding:8px}.flowers{position:absolute;left:-40px;top:-60px;width:230px}</style></head><body><img class="flowers" src="${flowers}"><div class="copy"><img class="crown" src="${crown}"><h1>Ana Carolina</h1><p class="age">15 ANOS</p><p class="phrase">Uma noite de encanto, sonhos e magia.</p></div><img class="portrait" src="${portrait}"></body></html>`,
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
  const cover = await page.screenshot();
  await sharp(cover)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(target + "compartilhamento.jpg");
  await sharp(cover)
    .resize(960)
    .webp({ quality: 86 })
    .toFile(target + "modelo.webp");
} finally {
  await browser.close();
}
console.log("10 imagens otimizadas e capas preparadas em " + target);
