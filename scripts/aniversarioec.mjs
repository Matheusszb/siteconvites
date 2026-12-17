// Only explicitly named originals are included. Preserve aspect ratio and remove EXIF.
import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const dir = "convites/aniversarioec";
const out = "public/convites/eremilson-e-carlos";
await mkdir(out, { recursive: true });
const video =
  /^(01-praia|02-chegada-casa|03-piscina-tacas|04-brinde|05-revelacao)\.mp4$/i;
const image =
  /^(cena-0[1-6]|eremilson|carlos|juntos|casa-\d{2})\.(png|jpe?g|webp|avif)$/i;
for (const file of await readdir(dir)) {
  const from = path.join(dir, file);
  const name = file.toLowerCase();
  if (video.test(file) || name === "musica.mp3") {
    await copyFile(from, path.join(out, name));
  } else if (image.test(file)) {
    await sharp(from)
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 88 })
      .toFile(path.join(out, path.parse(name).name + ".webp"));
  } else continue;
  console.log("Importado", file);
}
