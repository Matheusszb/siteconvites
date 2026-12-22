import sharp from "sharp";
import { mkdir, copyFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const folder = "convites/Gleidson & Irene";
const source = `${folder}/abertura-original.mp4`;
const output = "public/convites/gleidson-e-irene";
const ffmpeg =
  process.env.FFMPEG ||
  ".qa/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe";
await mkdir(output, { recursive: true });
// Optional import path. Preserve the original recording separately from delivery files.
if (process.argv[2]) await copyFile(process.argv[2], source);
await access(source);

// Both marks are on the stationary, empty paper background. Fill only those
// rectangles from their surrounding pixels; never crop or rescale the envelope.
execFileSync(ffmpeg, [
  "-y",
  "-loglevel",
  "error",
  "-i",
  source,
  "-map",
  "0:v:0",
  "-an",
  "-vf",
  "delogo=x=15:y=14:w=82:h=80,delogo=x=830:y=1837:w=230:h=66",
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
  `${output}/abertura-envelope.mp4`,
]);
// Freeze the actual final frame, including the same watermark treatment.
const last = execFileSync(
  ffmpeg,
  [
    "-loglevel",
    "error",
    "-sseof",
    "-0.25",
    "-i",
    `${output}/abertura-envelope.mp4`,
    "-vf",
    "reverse",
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
await sharp(last)
  .webp({ quality: 92 })
  .toFile(`${output}/envelope-ultimo-quadro.webp`);
console.log(
  "Abertura otimizada em 1080×1916, marcas cobertas e último quadro preparado.",
);
