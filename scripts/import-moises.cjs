// Run from the repository root. Original files remain in convites/aniversariomoises.
const fs = require("node:fs/promises");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const sharp = require("sharp");
const dir = "convites/aniversariomoises";
const out = "public/convites/aniversariomoises";
const names = {
  "Aniversário luxuoso em preto e dourado.png": "portas-fechadas",
  "Aniversário 22 em preto e dourado.png": "portas-abertas",
  "Arco de balões preto e champanhe-7.png": "arco-baloes",
  "Arranjo luxuoso de balões pretos e dourados-8.png": "baloes",
  "Bolo de aniversário preto com detalhes dourados-3.png": "bolo",
  "Confetes dourados metálicos de luxo-5.png": "confetes",
  "Divisor dourado com arabesco central-1.png": "divisoria",
  "Fitas douradas ondulantes para festa-6.png": "fitas",
  "Moldura dourada ornamentada com interior transparente-9.png": "moldura",
  "Número 22 dourado iluminado-2.png": "numero-22",
  "Selo de cera dourado com monograma MA-4.png": "selo-ma",
  "Velas douradas de aniversário acesas-10.png": "velas",
};
async function main() {
  await fs.mkdir(out, { recursive: true });
  for (const [file, name] of Object.entries(names)) {
    await sharp(path.join(dir, file))
      .rotate()
      .resize({
        width: name.startsWith("portas") ? 1051 : 1200,
        withoutEnlargement: true,
      })
      .webp({ quality: 87, alphaQuality: 100 })
      .toFile(path.join(out, name + ".webp"));
  }
  const ff =
    process.env.FFMPEG ||
    ".qa/video-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe";
  execFileSync(ff, [
    "-y",
    "-loglevel",
    "error",
    "-i",
    dir + "/kling_20261219_VIDEO_Cinematic__5593_0.mp4",
    "-i",
    dir + "/kling_20261219_VIDEO_The_camera_5614_0.mp4",
    "-filter_complex",
    "[0:v:0]settb=AVTB,setpts=PTS-STARTPTS[a];[1:v:0]settb=AVTB,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=0.35:offset=4.69,format=yuv420p[v]",
    "-map",
    "[v]",
    "-c:v",
    "libx264",
    "-crf",
    "22",
    "-preset",
    "fast",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    out + "/abertura.mp4",
  ]);
  execFileSync(ff, [
    "-y",
    "-loglevel",
    "error",
    "-sseof",
    "-0.045",
    "-i",
    out + "/abertura.mp4",
    "-frames:v",
    "1",
    out + "/quadro-final.png",
  ]);
  await sharp(out + "/quadro-final.png")
    .webp({ quality: 88 })
    .toFile(out + "/quadro-final.webp");
  await fs.unlink(out + "/quadro-final.png");
  execFileSync(ff, [
    "-y",
    "-loglevel",
    "error",
    "-i",
    out + "/abertura.mp4",
    "-frames:v",
    "1",
    out + "/primeiro-quadro.png",
  ]);
  await sharp(out + "/primeiro-quadro.png")
    .webp({ quality: 92 })
    .toFile(out + "/primeiro-quadro.webp");
  await fs.unlink(out + "/primeiro-quadro.png");
  await sharp(dir + "/Aniversário 22 em preto e dourado.png")
    .resize(1200, 630, { fit: "cover", position: "center" })
    .jpeg({ quality: 87 })
    .toFile(out + "/compartilhamento.jpg");
  console.log("Mídias de Moisés importadas e otimizadas.");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
