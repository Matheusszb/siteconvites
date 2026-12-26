import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import wedding from "../app/c/franciele-e-maycon/details.json" with { type: "json" };

const folder = `public/convites/${wedding.slug}`;
const fonts = "node_modules/@fontsource";
const resources = {
  "papel.webp": `${folder}/papel.webp`,
  "jardim.webp": `${folder}/jardim.webp`,
  "monograma.webp": `${folder}/monograma.webp`,
  "names.woff2": `${fonts}/great-vibes/files/great-vibes-latin-400-normal.woff2`,
  "date.woff2": `${fonts}/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2`,
};
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.route("http://localhost/**", async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    await route.fulfill({
      body: await readFile(resources[name]),
      contentType: name.endsWith("woff2") ? "font/woff2" : "image/webp",
    });
  });
  await page.setContent(`
    <base href="http://localhost/">
    <style>
      @font-face {font-family:Names; src:url(names.woff2)}
      @font-face {font-family:Date; src:url(date.woff2)}
      body {margin:0; display:flex; background:#f7f3ea; color:#46543b}
      main {width:660px; height:630px; background:url(papel.webp) center/cover;
        display:flex; align-items:center; justify-content:center; flex-direction:column}
      .photo {width:540px; height:630px; object-fit:cover; object-position:50% 38%;
        border-left:4px double #c4a16a; box-sizing:border-box}
      .mark {width:126px; margin-bottom:20px}
      h1 {font:normal 83px/1.15 Names; text-align:center; margin:0}
      span {display:block; color:#967037; font-size:58px}
      p {font:normal 32px Date; margin:28px 0 0; letter-spacing:2px}
    </style>
    <main>
      <img class="mark" src="monograma.webp">
      <h1></h1>
      <p></p>
    </main>
    <img class="photo" src="jardim.webp">
  `);
  await page.evaluate(async ({ couple, dateLabel }) => {
    const [first, second] = couple.split(" & ");
    const and = document.createElement("span");
    and.textContent = "&";
    document.querySelector("h1").append(first, and, second);
    document.querySelector("p").textContent = dateLabel || "Nosso casamento";
    await Promise.all([...document.images].map((image) => image.decode()));
    await document.fonts.ready;
  }, wedding);
  await page.screenshot({
    path: `${folder}/compartilhamento.jpg`,
    quality: 91,
  });
} finally {
  await browser.close();
}
