import { test, expect } from "@playwright/test";

const url = "http://127.0.0.1:3000/previa/aniversariomoises";
test.setTimeout(35000);

test("música aguarda o toque e permite pausar e retomar sem duplicação", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const audio = page.locator("audio");
  expect(
    await audio.evaluate(
      (a: HTMLAudioElement) => a.paused && a.currentTime === 0,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Toque no selo para entrar" }).click();
  await expect(page.locator("[data-opening]")).toHaveCount(0);
  await expect
    .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0.1);
  await page.getByRole("button", { name: "Pausar música" }).click();
  expect(await audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  const pausedAt = await audio.evaluate((a: HTMLAudioElement) => a.currentTime);
  await page.getByRole("button", { name: "Tocar música" }).click();
  await expect
    .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(pausedAt);
  await expect(audio).toHaveCount(1);
});

test("selo inicia uma única reprodução inline e revela o convite", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  await expect(page.locator("main").locator("..")).toHaveAttribute("inert", "");
  const movie = page.locator("video");
  const filmBounds = await movie.boundingBox();
  const landingBounds = await page
    .locator("[data-party-picture]")
    .boundingBox();
  expect(filmBounds).toEqual(landingBounds);
  expect(await movie.getAttribute("poster")).toBe(
    await page.locator('img[fetchpriority="high"]').getAttribute("src"),
  );
  await movie.evaluate((v) => {
    v.dataset.plays = "0";
    v.addEventListener("play", () => {
      v.dataset.plays = String(Number(v.dataset.plays) + 1);
    });
  });
  await page
    .getByRole("button", { name: "Toque no selo para entrar" })
    .dblclick();
  await expect
    .poll(() => movie.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.1);
  expect(await movie.evaluate((v: HTMLVideoElement) => v.playsInline)).toBe(
    true,
  );
  await expect(movie).toHaveAttribute("data-plays", "1");
  await expect(
    page.locator('[data-opening][data-phase="revealing"]'),
  ).toHaveCount(1, { timeout: 15000 });
  await expect
    .poll(() =>
      page
        .locator("[data-party-picture]")
        .evaluate((img) =>
          Number(getComputedStyle(img.nextElementSibling!).opacity),
        ),
    )
    .toBeGreaterThan(0);
  await expect(movie).toHaveAttribute("data-visible", "true");
  await expect(page.locator("[data-opening]")).toHaveCount(0, {
    timeout: 18000,
  });
  await expect(
    page.getByRole("heading", { name: "Moisés Alves", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Confirmar Presença", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});

test("detalhes, calendário e dúvidas funcionam no convite ampliado", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator("[data-opening]")).toHaveCount(0);
  await expect(page.locator("#encontro")).toContainText("Às 19h");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Salvar a data", exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("aniversario-moises-alves.ics");
  await page
    .getByText("Como incluo os acompanhantes?", { exact: true })
    .click();
  await expect(page.locator("details[open]")).toContainText(
    "nome dos acompanhantes",
  );
  await expect(
    page.getByRole("link", { name: "Falar com Moisés" }),
  ).toHaveAttribute("href", /^https:\/\/wa.me\/5535998553654\?text=/);
});

test("vídeo indisponível e movimento reduzido mantêm uma saída funcional", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/abertura.mp4", (route) => route.abort());
  await page.goto(url);
  await page.getByRole("button", { name: "Toque no selo para entrar" }).click();
  await expect(page.locator("[data-opening]")).toHaveCount(0, {
    timeout: 15000,
  });
  await expect(page.getByRole("link", { name: "Como chegar" })).toHaveCount(0);
  await page.unroute("**/abertura.mp4");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Toque no selo para entrar" }).click();
  await expect(page.locator("[data-opening]")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});

test("formulário valida dados e a prévia nunca anuncia gravação", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator("[data-opening]")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Confirmar Presença", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Informe seu nome");
  await dialog
    .getByRole("textbox", { name: "Seu nome completo", exact: true })
    .fill("Convidado Teste");
  await dialog
    .getByRole("textbox", { name: "Seu telefone / WhatsApp", exact: true })
    .fill("000");
  await dialog.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("telefone com DDD");
  await dialog
    .getByRole("textbox", { name: "Seu telefone / WhatsApp", exact: true })
    .fill("(35) 99855-3654");
  await dialog.getByRole("button", { name: "Aumentar", exact: true }).click();
  await dialog
    .getByRole("textbox", {
      name: "Nome completo do acompanhante 1",
      exact: true,
    })
    .fill("Acompanhante Teste");
  await dialog.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Prévia sem gravação. Nenhuma confirmação foi enviada.",
  );
  await expect(
    page.getByText("Presença confirmada!", { exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});
