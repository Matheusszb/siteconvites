import { test, expect } from "@playwright/test";
import { wedding } from "../app/c/lucilia-e-pedro-henrique/details";
import { gifts, giftMoney } from "../lib/lucilia-gifts";
const url = `${process.env.PLAYWRIGHT_TEST_BASE_URL || "http://127.0.0.1:3000"}/previa/lucilia-e-pedro-henrique`;
test.setTimeout(45000);
for (const width of [320, 390, 768, 1440]) {
  test(`Lucília: acessibilidade, Pix, galeria e grupo em ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [],
      posts: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (r.method() === "POST") posts.push(r.url());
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
    await page.goto(url, { waitUntil: "networkidle" });
    const cover = page.locator("dialog[open]");
    await expect(cover).toContainText(wedding.couple);
    await expect(cover).toContainText(wedding.dateLabel);
    await page
      .getByRole("button", { name: "Toque no lacre para abrir o convite" })
      .press("Enter");
    await expect(page.locator("#couple-name")).toBeFocused({ timeout: 12000 });
    await expect(page.locator("[inert]")).toHaveCount(0);
    const giftTrigger = page.getByRole("link", {
      name: "Presentear noivos",
      exact: true,
    });
    await giftTrigger.click();
    const giftList = page.getByRole("dialog", {
      name: "Lista de presentes",
      exact: true,
    });
    await expect(giftList).toBeVisible();
    await expect(giftList.getByRole("article")).toHaveCount(48);
    const radioSize = await giftList.getByRole("radio").first().boundingBox();
    expect(radioSize!.width).toBeLessThanOrEqual(24);
    expect(radioSize!.height).toBeLessThanOrEqual(24);
    for (const gift of gifts) {
      const card = giftList.getByRole("article", {
        name: gift.name,
        exact: true,
      });
      await card
        .getByRole("button", { name: "Copiar Pix", exact: true })
        .click();
      await expect(card.getByRole("status")).toHaveText(
        `Pix copiado! No banco, digite ${giftMoney(gift.value)}.`,
      );
      expect(await page.locator("html").getAttribute("data-copied")).toBe(
        wedding.pix,
      );
    }
    await giftList
      .getByRole("article", { name: "Jogo de panelas", exact: true })
      .getByRole("radio")
      .check();
    expect(
      await giftList.evaluate((el) => el.scrollWidth > el.clientWidth),
    ).toBe(false);
    await page.keyboard.press("Escape");
    await expect(giftList).not.toBeVisible();
    await expect(giftTrigger).toBeFocused();
    await expect(
      page.getByLabel("Sobre o presente", { exact: false }),
    ).toHaveValue("planned");
    await expect(
      page.getByLabel("Qual presente?", { exact: true }),
    ).toHaveValue("presente-1-1");
    await page
      .getByLabel("Sobre o presente", { exact: false })
      .selectOption("given");
    await expect(
      page.getByLabel("Qual presente?", { exact: true }),
    ).toHaveValue("presente-1-1");
    await expect(page.locator("#lp-gift-choice option")).toHaveText([
      "Vou escolher depois",
      "Vou presentear",
      "Já presenteei",
    ]);
    await page
      .getByLabel("Sobre o presente", { exact: false })
      .selectOption("later");
    await expect(
      page.getByLabel("Qual presente?", { exact: true }),
    ).toHaveCount(0);
    await expect(page.locator("#presentes")).not.toContainText(wedding.pix);
    const galleryTrigger = page.getByRole("button", {
      name: "Ampliar fotografia 1 de 8",
      exact: true,
    });
    await galleryTrigger.click();
    await expect(
      page.getByRole("dialog", { name: "Galeria de fotografias" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Próxima fotografia", exact: true })
      .click();
    await expect(page.locator("dialog[open] p[aria-live=polite]")).toHaveText(
      "2 / 8",
    );
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("dialog[open] p[aria-live=polite]")).toHaveText(
      "1 / 8",
    );
    await page.keyboard.press("Escape");
    await expect(galleryTrigger).toBeFocused();
    await page.locator("#lp-name").fill("Ana Silva");
    await page.locator("#lp-phone").fill("11988887777");
    await page.getByRole("radio", { name: "Sim, com alegria!" }).check();
    await expect(
      page.getByText("Crianças até 10 anos", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Adicionar adulto", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Adicionar criança", exact: true })
      .click();
    await page.getByLabel("Nome do adulto 2").fill("José Silva");
    await page.getByLabel("Nome da criança 1").fill("Bia Silva");
    await expect(page.locator("#presenca p[aria-live=polite]")).toHaveText(
      "Seu grupo: 3 pessoas · 2 adultos e 1 criança",
    );
    await page
      .getByRole("button", { name: "Confirmar presença", exact: true })
      .click();
    await expect(page.locator("#presenca [role=alert]")).toContainText(
      "Nenhuma confirmação foi enviada.",
    );
    await page.getByRole("radio", { name: "Não poderei ir" }).check();
    await expect(page.locator("input[name=guest]")).toHaveCount(1);
    await expect(page.locator('a[href*="google.com/maps"],iframe')).toHaveCount(
      0,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
    expect(posts).toEqual([]);
  });
}

test("o novo vídeo completo aguarda o toque e mantém a mesma música depois da abertura", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url, { waitUntil: "networkidle" });
  const movie = page.locator("dialog video");
  await expect
    .poll(() => movie.evaluate((el: HTMLVideoElement) => el.readyState))
    .toBeGreaterThanOrEqual(2);
  expect(await movie.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  expect(
    await movie.evaluate((el: HTMLVideoElement) => el.duration),
  ).toBeCloseTo(wedding.opening.durationSeconds, 2);
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect
    .poll(() => movie.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0.1);
  await movie.evaluate((el: HTMLVideoElement) => el.pause());
  await page.waitForTimeout(4100);
  await expect(page.locator("dialog[open]")).toHaveAttribute(
    "data-phase",
    "playing",
  );
  await expect(page.locator("[inert]")).toHaveCount(1);
  await movie.evaluate(async (el: HTMLVideoElement) => {
    el.currentTime = el.duration - 0.25;
    await el.play();
  });
  await expect(page.locator("#couple-name")).toBeFocused({ timeout: 5000 });
  const song = page.locator("audio");
  await expect(song).toHaveAttribute("src", wedding.music);
  await expect
    .poll(() =>
      song.evaluate((el: HTMLAudioElement) => !el.paused && el.currentTime > 0),
    )
    .toBe(true);
  await page
    .getByRole("button", { name: "Pausar música", exact: true })
    .click();
  expect(await song.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await page
    .getByRole("button", { name: "Ativar música", exact: true })
    .click();
  await expect
    .poll(() => song.evaluate((el: HTMLAudioElement) => el.paused))
    .toBe(false);
});

test("falha de cópia mostra o Pix original para seleção manual", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("blocked");
        },
      },
    });
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect(page.locator("#couple-name")).toBeFocused({ timeout: 12000 });
  await page
    .getByRole("link", { name: "Presentear noivos", exact: true })
    .click();
  const card = page.getByRole("article", { name: "Air fryer", exact: true });
  await card.getByRole("button", { name: "Copiar Pix", exact: true }).click();
  const manual = card.getByLabel("Pix para copiar manualmente");
  await expect(manual).toHaveValue(wedding.pix);
  await expect(manual).toBeFocused();
  await expect(card.getByRole("status")).toContainText(
    "No banco, digite R$ 400.",
  );
  expect(
    await manual.evaluate(
      (el: HTMLInputElement) => el.selectionEnd! - el.selectionStart!,
    ),
  ).toBe(wedding.pix.length);
});

test("falha de vídeo mantém a abertura alternativa e libera o convite", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route(`**/${wedding.opening.video.split("/").pop()}`, (route) =>
    route.abort(),
  );
  await page.goto(url, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect(page.locator("dialog video")).toHaveCount(0);
  await expect(page.locator("#couple-name")).toBeFocused({ timeout: 5000 });
  await expect(page.locator("[inert]")).toHaveCount(0);
});
