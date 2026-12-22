import { test, expect } from "@playwright/test";
import { gifts, wedding } from "../app/c/gleidson-e-irene/details";

const preview = "http://127.0.0.1:3000/previa/gleidson-e-irene";
test.setTimeout(45000);

for (const width of [360, 390, 768, 1440]) {
  test(`convite, Pix, teclado e resposta em ${width}px`, async ({ page }) => {
    const errors: string[] = [],
      posts: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (request.method() === "POST") posts.push(request.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (value: string) => {
            document.documentElement.dataset.copied = value;
          },
        },
      });
    });
    await page.goto(preview, { waitUntil: "networkidle" });
    await expect(page.locator("main").locator("..")).toHaveAttribute(
      "inert",
      "",
    );
    await page
      .getByRole("button", { name: "Toque no lacre para abrir o convite" })
      .press("Enter");
    await expect(
      page.getByRole("region", {
        name: "Abertura do convite de Gleidson e Irene",
      }),
    ).toHaveCount(0);
    await expect(page.locator("#couple")).toBeFocused();
    await expect(page.locator("main").locator("..")).not.toHaveAttribute(
      "inert",
    );
    await expect(page.getByRole("timer")).toContainText("dias");
    for (const gift of gifts) {
      const card = page.locator(`[data-metal="${gift.id}"]`);
      await card.getByRole("button", { name: "Copiar código Pix" }).click();
      await expect(
        card.getByRole("button", { name: "Código Pix copiado!" }),
      ).toBeVisible();
      expect(await page.locator("html").getAttribute("data-copied")).toBe(
        gift.code,
      );
      const trigger = card.getByRole("button", {
        name: `Ampliar QR Code ${gift.title}`,
      });
      await trigger.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute(
        "src",
        new RegExp(`pix-${gift.id}.jpg$`),
      );
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
      await expect(trigger).toBeFocused();
    }
    const form = page.locator("#presenca form");
    await expect(form).toHaveCount(0);
    const openForm = page
      .locator("#presenca")
      .getByRole("button", { name: "Confirmar presença" });
    await expect(openForm).toHaveAttribute("aria-expanded", "false");
    await openForm.click();
    await expect(form.getByLabel("Nome completo")).toBeFocused();
    await form.getByLabel("Nome completo").fill("Ana Silva");
    await form.getByLabel("Você irá ao casamento?").selectOption("yes");
    await form.getByLabel("WhatsApp com DDD").fill("123");
    await form.getByRole("button", { name: "Adicionar acompanhante" }).click();
    await form.getByRole("button", { name: "Adicionar acompanhante" }).click();
    await form.getByLabel("Nome do acompanhante 1").fill("Beatriz Silva");
    await form.getByLabel("Nome do acompanhante 2").fill("Carlos Silva");
    await form.getByRole("button", { name: "Remover acompanhante" }).click();
    await expect(form.getByLabel("Nome do acompanhante 2")).toHaveCount(0);
    await form.getByRole("button", { name: "Confirmar presença" }).click();
    await expect(form.getByRole("alert")).toContainText("telefone válido");
    await form.getByLabel("WhatsApp com DDD").fill("86988887777");
    await form
      .getByLabel("Uma mensagem aos noivos")
      .fill("Felicidades aos noivos!");
    await form.getByRole("button", { name: "Confirmar presença" }).click();
    await expect(form.getByRole("alert")).toHaveText(
      "Prévia sem gravação. Nenhuma confirmação foi enviada.",
    );
    await form.getByLabel("Você irá ao casamento?").selectOption("no");
    await expect(form.locator('input[name="guest"]')).toHaveCount(1);
    await form.getByRole("button", { name: "Enviar resposta" }).click();
    await expect(form.getByRole("alert")).toHaveText(
      "Prévia sem gravação. Nenhuma confirmação foi enviada.",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
    expect(posts).toEqual([]);
    const maps = page.locator('a[href*="google.com/maps"]');
    await expect(maps).toHaveCount(2);
    expect(await maps.first().getAttribute("href")).toContain("api=1");
  });
}

test("vídeo pré-carrega pausado, mantém enquadramento e só libera o cartão no ended", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(preview, { waitUntil: "networkidle" });
  const video = page.locator("video"),
    root = page.getByRole("region", {
      name: "Abertura do convite de Gleidson e Irene",
    });
  await expect(video).toHaveAttribute("preload", "auto");
  await expect(video).toHaveAttribute("playsinline", "");
  await expect(video).not.toHaveAttribute("controls");
  await expect(video).toHaveJSProperty("paused", true);
  await expect(video).toHaveJSProperty("currentTime", 0);
  await expect(video).toHaveJSProperty("loop", false);
  const initialBox = await page
    .locator('img[class*="closedImage"]')
    .boundingBox();
  expect(await video.boundingBox()).toEqual(initialBox);
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect(root).toHaveAttribute("data-phase", "video");
  await expect
    .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0.2);
  expect(await video.boundingBox()).toEqual(initialBox);
  await video.evaluate((el) => (el as HTMLVideoElement).pause());
  // A paused clip must never advance through a timer based on its duration.
  await page.waitForTimeout(3200);
  await expect(root).toHaveAttribute("data-phase", "video");
  await expect(page.locator('div[class*="cardMotion"]')).toHaveCSS(
    "opacity",
    "0",
  );
  await video.evaluate((el) => (el as HTMLVideoElement).play());
  await expect(root).toHaveAttribute("data-phase", "card", { timeout: 8000 });
  await expect(video).toHaveJSProperty("ended", true);
  await expect(video).toHaveJSProperty("paused", true);
  expect(
    await page
      .locator('img[class*="frontPocket"]')
      .evaluate((el) => getComputedStyle(el).clipPath),
  ).toContain("polygon");
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    "hidden",
  );
  await page.waitForTimeout(350);
  await expect(video).toHaveJSProperty("ended", true);
  await expect(root).toHaveCount(0, { timeout: 7000 });
  await expect(page.locator("#couple")).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  const audio = page.locator("audio");
  await expect(audio).toHaveAttribute("loop");
  await expect(audio).toHaveAttribute("src", wedding.music);
  // Safari includes MP3 frame padding in the reported duration.
  await expect
    .poll(() => audio.evaluate((el) => (el as HTMLAudioElement).duration))
    .toBeCloseTo(50, 0);
  await expect
    .poll(() => audio.evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0);
  if (!(await audio.evaluate((el) => (el as HTMLAudioElement).paused)))
    await page.getByRole("button", { name: "Pausar música" }).click();
  await expect(
    page.getByRole("button", { name: "Ativar música" }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("falha do MP4 usa as imagens e conclui a abertura sem prender a rolagem", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(preview, { waitUntil: "networkidle" });
  // WebKit's media network process can bypass page.route. A genuinely missing
  // source exercises the same MediaError/onError path in both browser engines.
  await page.locator("video").evaluate((el) => {
    const media = el as HTMLVideoElement;
    media.src = "/convites/gleidson-e-irene/abertura-ausente.mp4";
    media.load();
  });
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((el) => (el as HTMLVideoElement).error?.code ?? 0),
    )
    .toBeGreaterThan(0);
  const root = page.getByRole("region", {
    name: "Abertura do convite de Gleidson e Irene",
  });
  await expect(root).toHaveAttribute("data-phase", "closed");
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect(root).toHaveAttribute("data-phase", "fallback");
  await expect(root).toHaveCount(0, { timeout: 7000 });
  await expect(page.locator("#couple")).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
});

test("reprodução recusada permite pular e não tenta reiniciar o vídeo", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this instanceof HTMLVideoElement)
        return Promise.reject(
          new DOMException("Playback blocked", "NotAllowedError"),
        );
      return play.call(this);
    };
  });
  await page.goto(preview, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(
    page.getByRole("region", {
      name: "Abertura do convite de Gleidson e Irene",
    }),
  ).toHaveCount(0);
  await expect(page.locator("#couple")).toBeFocused();
});
