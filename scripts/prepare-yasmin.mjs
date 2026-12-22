// Otimiza exclusivamente as artes fornecidas; mantém os originais intactos.
import sharp from "sharp";
import {
  mkdir,
  readdir,
  copyFile,
  writeFile,
  readFile,
} from "node:fs/promises";
import { chromium } from "@playwright/test";
const source = "convites/yasmin/imagens/";
const target = "public/convites/yasmin/";
await mkdir(target, { recursive: true });
const names = {
  "03_princesa.png": ["princesa", 900],
  "04_numero_15.png": ["numero-15", 500],
  "05_livro.png": ["livro", 900],
  "06_flores_esquerda.png": ["flores-esquerda", 620],
  "07_flores_direita.png": ["flores-direita", 680],
  "08_arabesco.png": ["arabesco", 650],
  "09_moldura.png": ["moldura", 650],
  "10_relogio.png": ["relogio", 450],
  "11_carruagem.png": ["carruagem", 800],
  "12_presentes.png": ["presentes", 700],
  "13_pergaminho.png": ["pergaminho", 750],
  "14_coroa.png": ["coroa", 460],
  "15_fundo_perolado.png": ["fundo-perolado", 1100],
  "16_palacio.png": ["palacio", 1100],
  "17_petalas.png": ["petalas", 600],
  "Convite esmeralda aberto_ 15 de Yasmym-2.png": ["convite-aberto", 1100],
  "Envelope esmeralda com laço dourado-1.png": ["envelope", 1100],
};
const sizes = {};
for (const [file, [name, width]] of Object.entries(names)) {
  let image = sharp(source + file);
  const metadata = await image.metadata();
  if (metadata.hasAlpha) image = image.trim({ threshold: 8 });
  await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(target + name + ".webp");
  const result = await sharp(target + name + ".webp").metadata();
  sizes[name] = [result.width, result.height];
}
await writeFile(
  "app/c/yasmin/artwork.json",
  JSON.stringify(sizes, null, 2) + "\n",
);
// Arquivos opcionais serão aproveitados quando forem fornecidos nesta pasta.
for (const file of await readdir("convites/yasmin/", { withFileTypes: true })) {
  if (file.isFile() && /\.(mp4|mp3|m4a)$/i.test(file.name))
    await copyFile("convites/yasmin/" + file.name, target + file.name);
}
console.log("17 artes otimizadas em " + target);
const data = async (file, type = "image/webp") =>
  `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const [background, princess, number, flowers, font] = await Promise.all([
  data(target + "fundo-perolado.webp"),
  data(target + "princesa.webp"),
  data(target + "numero-15.webp"),
  data(target + "flores-direita.webp"),
  data(
    "node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2",
    "font/woff2",
  ),
]);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  await page.setContent(
    `<html><head><style>@font-face{font-family:Script;src:url('${font}')}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#fff9e8 url('${background}') center/cover}.copy{position:absolute;left:35px;top:60px;width:700px;text-align:center}.number{width:165px;height:165px;object-fit:contain;margin:auto}h1{font:400 175px/1.25 Script;color:#a57515;margin:4px 0}.date{font:24px Georgia;color:#173d28;letter-spacing:1px}.princess{position:absolute;right:50px;bottom:15px;width:390px;height:570px;object-fit:contain}.flowers{position:absolute;right:-10px;bottom:-20px;width:280px}</style></head><body><div class="copy"><img class="number" src="${number}"><h1>Yasmym</h1><div class="date">Um sonho, uma história, um momento inesquecível.</div></div><img class="princess" src="${princess}"><img class="flowers" src="${flowers}"></body></html>`,
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
  await sharp(await page.screenshot())
    .resize(1200, 630)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(target + "compartilhamento.jpg");
} finally {
  await browser.close();
}
await sharp(target + "convite-aberto.webp")
  .resize(960, 960, { fit: "cover", position: "centre" })
  .webp({ quality: 88 })
  .toFile(target + "modelo.webp");
console.log("Capas do painel e do modelo exportadas com as artes originais.");
