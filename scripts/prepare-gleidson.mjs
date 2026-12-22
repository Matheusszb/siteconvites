import sharp from "sharp";
import { mkdir, readdir, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import music from "../app/c/gleidson-e-irene/music.json" with { type: "json" };

// Preserve the couple's originals. Only optimized delivery copies are written.
const source = "convites/Gleidson & Irene/imagens";
const output = "public/convites/gleidson-e-irene";
await mkdir(output, { recursive: true });
const names = [
  "envelope-fechado",
  "envelope-aberto",
  "lacre",
  "cartao",
  "fundo",
  "rosas",
  "cetim",
  "papel",
  "aliancas",
  "jantar",
  "jantar-romantico",
  "banquete",
  "picanha",
];
const files = (await readdir(source))
  .filter((file) => /^\d\d_/.test(file))
  .sort();
for (const [i, file] of files.entries()) {
  await sharp(`${source}/${file}`)
    .resize({ width: 1100, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(`${output}/${names[i]}.webp`);
}
for (const [name, original] of Object.entries({
  bronze: "qr code bronze.jpeg",
  prata: "qrcodeprata.jpeg",
  ouro: "qrcoed ouro.jpeg",
})) {
  // Byte-for-byte original QR images, without filters or regeneration.
  await copyFile(`${source}/${original}`, `${output}/pix-${name}.jpg`);
}
await sharp(`${source}/${files[0]}`)
  .resize(520)
  .webp({ quality: 88 })
  .toFile(`${output}/modelo.webp`);
const title = Buffer.from(
  `<svg width="1200" height="630"><style>text{font-family:Georgia,serif;fill:#fff9ef}</style><text x="600" y="280" text-anchor="middle" font-size="78" font-style="italic">Gleidson &amp; Irene</text><path d="M480 335H720" stroke="#c9a45d"/><text x="600" y="400" text-anchor="middle" font-size="30">29 de dezembro de 2026</text></svg>`,
);
await sharp(`${output}/fundo.webp`)
  .resize(1200, 630, { fit: "cover", position: "bottom" })
  .composite([{ input: title }])
  .jpeg({ quality: 90 })
  .toFile(`${output}/compartilhamento.jpg`);

// Use only the recording supplied by the user. Keep its original untouched.
const ffmpeg =
  process.env.FFMPEG ||
  ".qa/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe";
execFileSync(ffmpeg, [
  "-y",
  "-loglevel",
  "error",
  "-ss",
  String(music.start),
  "-i",
  `${source}/${music.source}`,
  "-t",
  String(music.duration),
  "-af",
  `loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=in:st=0:d=${music.fadeIn},afade=t=out:st=${music.duration - music.fadeOut}:d=${music.fadeOut}`,
  "-codec:a",
  "libmp3lame",
  "-b:a",
  "160k",
  "-ar",
  "44100",
  "-ac",
  "2",
  "-map_metadata",
  "-1",
  "-metadata",
  `title=${music.title}`,
  "-metadata",
  `artist=${music.artist}`,
  `${output}/${music.file}`,
]);
console.log(
  "13 artes otimizadas, 3 QR codes originais e trecho da música fornecida preparados.",
);
