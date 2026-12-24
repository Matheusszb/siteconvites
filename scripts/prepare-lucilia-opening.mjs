import { mkdir, copyFile, writeFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const original = "convites/Lucília & Pedro Henrique/abertura-kling-20261224.mp4";
const output = "public/convites/lucilia-e-pedro-henrique";
const ffmpeg =
  process.env.FFMPEG ||
  ".qa/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe";
await mkdir(output, { recursive: true });
if (process.argv[2]) await copyFile(process.argv[2], original);
await access(original);
// Nova animação fornecida em 24/12/2026, preservada integralmente.
const info = {
  video: "abertura-envelope-v2.mp4",
  poster: "abertura-primeiro-quadro-v2.webp",
  lastFrame: "abertura-ultimo-quadro-v2.webp",
  width: 1080,
  height: 1916,
  fps: 24,
  frames: 121,
  durationSeconds: 121 / 24,
};
execFileSync(
  ffmpeg,
  [
    "-y",
    "-loglevel",
    "error",
    "-i",
    original,
    "-map",
    "0:v:0",
    "-an",
    "-frames:v",
    String(info.frames),
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-profile:v",
    "main",
    "-level:v",
    "4.0",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-map_metadata",
    "0",
    `${output}/${info.video}`,
  ],
  { stdio: "pipe" },
);
for (const [frame, name] of [
  [0, info.poster],
  [info.frames - 1, info.lastFrame],
]) {
  const png = execFileSync(
    ffmpeg,
    [
      "-loglevel",
      "error",
      "-i",
      `${output}/${info.video}`,
      "-vf",
      `select=eq(n\\,${frame})`,
      "-frames:v",
      "1",
      "-f",
      "image2pipe",
      "-c:v",
      "png",
      "pipe:1",
    ],
    { maxBuffer: 16 * 1024 * 1024 },
  );
  await sharp(png).webp({ quality: 92 }).toFile(`${output}/${name}`);
}
// Sharing covers use the couple's photo; rebuilding the video must not replace them.
await copyFile(
  "public/convites/ana-laura-e-joao-victor/musica.mp3",
  `${output}/musica-ana-laura-e-joao-victor.mp3`,
);
await writeFile(
  "app/c/lucilia-e-pedro-henrique/opening.json",
  JSON.stringify(info, null, 2) + "\n",
);
console.log(
  `Abertura: ${info.frames} quadros, ${info.durationSeconds.toFixed(3)}s, sem áudio. Trilha copiada integralmente do convite de Ana Laura e João Victor.`,
);
