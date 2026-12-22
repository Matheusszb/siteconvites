import { test, expect } from "@playwright/test";
const origin = "http://127.0.0.1:3000";
const preview = origin + "/previa/yasmin";
test.setTimeout(45000);

for (const viewport of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 1000 },
]) {
  test(`envelope, leitura, mapa e formulário em ${viewport.width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    const writes: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.method() === "POST" && new URL(request.url()).origin === origin)
        writes.push(request.url());
    });
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(preview);
    await expect(page).toHaveTitle("Yasmym · Prévia dos 15 anos");
    await expect(page.locator("main").locator("..")).toHaveAttribute(
      "inert",
      "",
    );
    await expect(page.locator("video")).toHaveCount(1);
    await expect(page.locator("audio")).toHaveCount(1);
    const bow = page.getByRole("button", { name: "Toque no laço para abrir" });
    await expect(bow).toBeEnabled();
    await bow.press("Enter");
    await page.getByRole("button", { name: "Pular abertura" }).click();
    await expect(
      page.getByRole("heading", { name: "Yasmym", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("region", { name: "Abertura do convite de Yasmym" }),
    ).toHaveCount(0);
    await expect(page.locator("time")).toHaveText("20 de fevereiro de 2027");
    const directions = page.getByRole("link", { name: "Como chegar" });
    await expect(directions).toHaveAttribute(
      "href",
      /!3d-5\.4514018!4d-47\.7161608/,
    );
    await expect(directions).toHaveAttribute("target", "_blank");
    const map = page.getByTitle("Mapa da localização — Fazenda São Raimundo");
    await expect(map).toBeVisible();
    await expect(map).toHaveAttribute(
      "src",
      "https://maps.google.com/maps?q=-5.4514018,-47.7161608&z=16&hl=pt-BR&output=embed",
    );
    await expect(page.getByText("Roupas: 36/M", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Calçados: 38/39", { exact: true }),
    ).toBeVisible();
    const confirm = page.getByRole("button", {
      name: "Confirmar Presença",
      exact: true,
    });
    await confirm.click();
    const dialog = page.getByRole("dialog", { name: "Confirmar Presença" });
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole("button", { name: "Confirmar", exact: true })
      .click();
    await expect(dialog.getByRole("alert")).toContainText("seu nome");
    await expect(dialog.getByLabel("Seu nome completo")).toBeFocused();
    await dialog.getByLabel("Seu nome completo").fill("Ana Silva");
    await dialog.getByRole("button", { name: "Aumentar", exact: true }).click();
    await dialog
      .getByLabel("Nome completo do acompanhante 1")
      .fill("Beatriz Silva");
    await dialog.getByLabel(/Seu telefone/).fill("11988887777");
    await dialog
      .getByRole("button", { name: "Confirmar", exact: true })
      .click();
    await expect(dialog.getByRole("alert")).toHaveText(
      "Prévia sem gravação. Nenhuma confirmação foi enviada.",
    );
    await page.keyboard.press("Escape");
    await expect(confirm).toBeFocused();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    expect(errors).toEqual([]);
    expect(writes).toEqual([]);
  });
}

test("abertura com movimento abre uma única vez e permite pular; efeitos têm pausa", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(preview);
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await expect(
    page.getByRole("region", { name: "Abertura do convite de Yasmym" }),
  ).toHaveAttribute("data-stage", "video");
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(
    page.getByRole("heading", { name: "Yasmym", exact: true }),
  ).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await page.getByRole("button", { name: "Pausar efeitos" }).click();
  await expect(
    page.getByRole("button", { name: "Retomar efeitos" }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("link", { name: /Sua presença/ }).click();
  await expect(page).toHaveURL(preview + "#presenca-yasmin");
  await expect(
    page.getByRole("button", { name: "Confirmar Presença", exact: true }),
  ).toBeInViewport();
  await page.reload();
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(
    page.getByRole("heading", { name: "Yasmym", exact: true }),
  ).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("contagem usa 19h de Brasília e a agenda é baixada como ICS", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-02-20T21:59:45Z"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(preview);
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator(".count strong")).toHaveText([
    "00",
    "00",
    "00",
    "15",
  ]);
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Salvar na agenda" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("yasmym-15-anos.ics");
  await page.clock.setFixedTime(new Date("2027-02-20T22:00:01Z"));
  await expect(page.getByRole("status")).toContainText("Chegou o grande dia");
});

test("autoplay é tentado ao carregar e o primeiro toque inicia a música sem abrir o envelope", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play;
    const probe = { attempts: 0, allowed: false };
    Object.assign(window, { yasminAudioProbe: probe });
    HTMLMediaElement.prototype.play = function () {
      if (this instanceof HTMLAudioElement) {
        probe.attempts++;
        if (!probe.allowed)
          return Promise.reject(
            new DOMException("Autoplay blocked", "NotAllowedError"),
          );
      }
      return original.call(this);
    };
    // Safari pode autorizar o áudio no click, mas rejeitar o pointerdown anterior.
    document.addEventListener(
      "click",
      () => {
        probe.allowed = true;
      },
      { capture: true, once: true },
    );
  });
  await page.goto(preview);
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.get(window, "yasminAudioProbe").attempts),
    )
    .toBeGreaterThan(0);
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.mouse.click(8, 100);
  await expect(
    page.getByRole("button", { name: "Pausar música" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator("audio")
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0);
  await expect(
    page.getByRole("button", { name: "Toque no laço para abrir" }),
  ).toBeVisible();
  await expect(page.locator("video")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Pausar música" }).click();
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(
    page.getByRole("heading", { name: "Yasmym", exact: true }),
  ).toBeFocused();
  await page.getByRole("link", { name: /Sua presença/ }).click();
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Tocar música" }).click();
  await expect(page.locator("audio")).toHaveJSProperty("paused", false);
});

test("vídeo completo dissolve no último quadro e a mesma música continua sem reiniciar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(preview);
  const audio = page.locator("audio"),
    video = page.locator("video");
  await expect(audio).toHaveAttribute("src", "/convites/yasmin/musica.mp3");
  await expect(video).toHaveAttribute(
    "poster",
    "/convites/yasmin/primeiro-quadro.webp",
  );
  await expect(video).toHaveJSProperty("muted", true);
  await expect(video).toHaveJSProperty("controls", false);
  await expect(video).toHaveJSProperty("loop", false);
  await expect
    .poll(() => audio.evaluate((a: HTMLAudioElement) => a.duration))
    .toBeGreaterThan(200);
  await audio.evaluate((a: HTMLAudioElement) => {
    a.currentTime = 25;
    Reflect.set(a, "continuityMarker", "original-audio");
  });
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await expect(audio).toHaveJSProperty("paused", false);
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.duration))
    .toBeCloseTo(3.041667, 2);
  const opening = page.getByRole("region", {
    name: "Abertura do convite de Yasmym",
  });
  await expect(opening).toHaveAttribute("data-stage", "leaving", {
    timeout: 12000,
  });
  const frozen = await video.evaluate((v: HTMLVideoElement) => ({
    paused: v.paused,
    time: v.currentTime,
    duration: v.duration,
    ready: v.readyState,
  }));
  expect(frozen.paused).toBe(true);
  expect(frozen.time).toBeGreaterThan(frozen.duration - 0.1);
  expect(frozen.ready).toBeGreaterThanOrEqual(2);
  await expect(
    page.getByRole("heading", { name: "Yasmym", exact: true }),
  ).toBeFocused();
  await expect(video).toHaveCount(0);
  await expect(audio).toHaveCount(1);
  expect(await audio.evaluate((a) => Reflect.get(a, "continuityMarker"))).toBe(
    "original-audio",
  );
  await expect(audio).toHaveJSProperty("paused", false);
  expect(
    await audio.evaluate((a: HTMLAudioElement) => a.currentTime),
  ).toBeGreaterThan(25);
});

test("falha no vídeo mantém acesso ao convite e à música", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(preview);
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  // Um 404 real também alcança o carregador de mídia nativo do WebKit.
  await page.locator("video").evaluate((video: HTMLVideoElement) => {
    video.src = "/convites/yasmin/arquivo-ausente-no-teste.mp4";
    video.load();
    void video.play().catch(() => {});
  });
  await expect(
    page.getByRole("heading", { name: "Yasmym", exact: true }),
  ).toBeFocused();
  await expect(page.locator("audio")).toHaveCount(1);
  await expect(page.getByRole("button", { name: /música/ })).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("convite público exige cadastro ativo e administração continua protegida", async ({
  request,
}) => {
  const response = await request.get(origin + "/c/yasmin");
  expect(response.status()).toBe(404);
  const admin = await request.get(origin + "/admin");
  expect(admin.url()).toContain("/login");
});
