// Run manually with FFmpeg on PATH or set FFMPEG to its executable.
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const out = "public/convites/eremilson-e-carlos";
const clips = [
  "01-praia",
  "02-chegada-casa",
  "03-piscina-tacas",
  "04-brinde",
  "05-revelacao",
];
await mkdir(out, { recursive: true });
function convert(number, ...args) {
  return execFileSync(
    process.env.FFMPEG || "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      `convites/aniversarioec/entrada/${number}.mp4`,
      "-map_metadata",
      "-1",
      ...args,
    ],
    { maxBuffer: 8 * 1024 * 1024 },
  );
}
for (const [i, clip] of clips.entries()) {
  // The last two seconds of clip 4 hold the same pose after the toast.
  convert(
    i + 1,
    ...(i === 3 ? ["-frames:v", "68"] : []),
    "-an",
    "-c:v",
    "libx264",
    "-threads",
    "6",
    "-preset",
    "slow",
    "-crf",
    "22",
    "-maxrate",
    "3200k",
    "-bufsize",
    "5000k",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    `${out}/${clip}.mp4`,
  );
  const still = convert(
    i + 1,
    "-frames:v",
    "1",
    "-f",
    "image2pipe",
    "-vcodec",
    "png",
    "-",
  );
  await sharp(still).webp({ quality: 87 }).toFile(`${out}/${clip}.webp`);
  console.log(clip);
}
// Isolate the original crystal sound. Clip 5 has another clink at the start.
convert(
  4,
  "-vn",
  "-ss",
  "1.19",
  "-t",
  "1.35",
  "-af",
  "highpass=f=750,volume=0.6,afade=t=out:st=0.75:d=0.6",
  "-ac",
  "1",
  "-b:a",
  "128k",
  `${out}/brinde.mp3`,
);
convert(
  5,
  "-vn",
  "-ss",
  "3.45",
  "-af",
  "highpass=f=2600,afade=t=in:d=0.4,afade=t=out:st=1.05:d=0.5",
  "-ac",
  "1",
  "-b:a",
  "128k",
  `${out}/brilho.mp3`,
);
