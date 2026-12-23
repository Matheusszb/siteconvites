import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const source = "convites/Lucília & Pedro Henrique";
const out = "public/convites/lucilia-e-pedro-henrique";
await fs.mkdir(out, { recursive: true });
await fs.mkdir(".qa", { recursive: true });
const originals = (await fs.readdir(source))
  .filter((f) => f.endsWith(".jpeg"))
  .sort();
const photos = [];
const cells = [];
for (const [i, file] of originals.entries()) {
  if ([0, 1, 11, 12].includes(i)) continue;
  const image = sharp(path.join(source, file)).rotate();
  const result = await image
    .resize({
      width: 1800,
      height: 1800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88 })
    .toFile(`${out}/foto-${i + 1}.webp`);
  photos.push({
    src: `foto-${i + 1}.webp`,
    width: result.width,
    height: result.height,
    alt: `Lucília e Pedro Henrique — fotografia ${i + 1}`,
  });
  const cell = cells.length;
  cells.push({
    input: await sharp(path.join(source, file))
      .rotate()
      .resize(180, 220, { fit: "contain", background: "#eee" })
      .extend({ bottom: 25, background: "#fff" })
      .composite([
        {
          input: Buffer.from(
            `<svg width="180" height="25"><text x="80" y="18" font-size="16">${i + 1}</text></svg>`,
          ),
          top: 220,
          left: 0,
        },
      ])
      .png()
      .toBuffer(),
    top: Math.floor(cell / 5) * 245,
    left: (cell % 5) * 180,
  });
}
await sharp({
  create: {
    width: 900,
    height: Math.ceil(cells.length / 5) * 245,
    channels: 3,
    background: "#fff",
  },
})
  .composite(cells)
  .png()
  .toFile(".qa/lucilia-contact.png");
const artNames = {
  1: "igreja",
  2: "envelope",
  3: "cartao",
  4: "presente",
  5: "ensaio",
  6: "papel",
  7: "monograma",
  8: "recepcao",
  9: "flores",
  10: "aliancas",
};
for (const file of await fs.readdir(`${source}/imagens site`)) {
  const n = Number(file.match(/-(\d+)\.png$/)?.[1]);
  if (!artNames[n]) continue;
  await sharp(`${source}/imagens site/${file}`)
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 91 })
    .toFile(`${out}/${artNames[n]}.webp`);
}
await fs.copyFile(
  (await fs.access(`${out}/abertura-primeiro-quadro.webp`).then(
    () => true,
    () => false,
  ))
    ? `${out}/abertura-primeiro-quadro.webp`
    : `${out}/envelope.webp`,
  `${out}/modelo.webp`,
);
await fs.mkdir("app/c/lucilia-e-pedro-henrique", { recursive: true });
await fs.writeFile(
  "app/c/lucilia-e-pedro-henrique/photos.json",
  JSON.stringify(photos, null, 2) + "\n",
);
for (const n of [1, 2, 12, 13])
  await fs.rm(`${out}/foto-${n}.webp`, { force: true });
await sharp(`${out}/monograma.webp`)
  .trim({ threshold: 20 })
  .resize(180, 180, { fit: "contain", background: "#f7f3e9" })
  .png()
  .toFile(`${out}/favicon.png`);
const portrait = await sharp(`${out}/ensaio.webp`)
  .resize(430, 630, { fit: "cover", position: "attention" })
  .toBuffer();
const copy = Buffer.from(
  `<svg width="1200" height="630"><rect width="1200" height="630" fill="#f7f3e9"/><rect x="460" y="32" width="707" height="566" fill="none" stroke="#b99b61"/><g fill="#14283f" text-anchor="middle" font-family="Georgia,serif"><text x="810" y="166" font-size="30" letter-spacing="4">VAMOS NOS CASAR!</text><text x="810" y="273" font-size="65" font-style="italic">Lucília &amp;</text><text x="810" y="352" font-size="61" font-style="italic">Pedro Henrique</text><text x="810" y="463" font-size="32">17 de abril de 2027</text><text x="810" y="509" font-size="24">Sábado, às 18h30</text></g></svg>`,
);
await sharp(copy)
  .composite([{ input: portrait, left: 0, top: 0 }])
  .jpeg({ quality: 90 })
  .toFile(`${out}/compartilhamento.jpg`);
console.log(`Preparadas ${photos.length} fotos e 10 artes.`);
