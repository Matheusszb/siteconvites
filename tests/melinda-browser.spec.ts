import { test, expect } from "@playwright/test";
import {
  confirmationUrl,
  MAPS_URL,
  VIDEO_HOTSPOT,
  VIDEO_SRC,
  WHATSAPP_RESPONSAVEL,
} from "../app/c/melinda/details";

const url = "http://127.0.0.1:3000/previa/melinda";
test.setTimeout(35000);

for (const size of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`convite legível e teclado em ${size.width} × ${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(url);
    await page.getByRole("button", { name: "Pular vídeo" }).click();
    await expect(
      page.getByRole("heading", { name: "Melinda", exact: true }),
    ).toBeFocused();
    await expect(page.locator("video")).toHaveCount(0);
    await expect(
      page.getByText("11 de janeiro de 2027 • 19h", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Dream Magic", { exact: true })).toBeVisible();
    const portrait = page.getByRole("img", { name: /Melinda sorrindo/ });
    await expect(portrait).toBeVisible();
    await expect
      .poll(() =>
        portrait.evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    const button = page.getByRole("link", {
      name: "Confirmar presença",
      exact: true,
    });
    await expect(button).toHaveAttribute(
      "href",
      confirmationUrl(WHATSAPP_RESPONSAVEL)!,
    );
    await expect(button).toHaveAttribute("target", "_blank");
    await page.keyboard.press("Tab");
    const details = page.getByRole("link", {
      name: "Veja os detalhes da festa",
    });
    await expect(details).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(url + "#detalhes-melinda");
    await page.keyboard.press("Tab");
    const map = page.getByRole("link", {
      name: "Ver localização do Dream Magic no Google Maps",
    });
    await expect(map).toBeFocused();
    await expect(map).toHaveAttribute("href", MAPS_URL);
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(button).toBeInViewport();
    await expect(page).toHaveURL(url + "#detalhes-melinda");
    await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(1);
    const checks = await page.locator("main").evaluate((main) => {
      const cta = main
        .querySelector('a[href^="https://wa.me/"]')!
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        pageHeight: main.getBoundingClientRect().height,
        minTarget: cta.height,
        animations: main.getAnimations({ subtree: true }).length,
        images: [...main.querySelectorAll("img")].every(
          (i) => i.complete && i.naturalWidth > 0,
        ),
      };
    });
    expect(checks.overflow).toBe(false);
    expect(checks.pageHeight).toBeGreaterThan(size.height);
    expect(checks.pageHeight).toBeLessThan(size.height * 3);
    expect(checks.minTarget).toBeGreaterThanOrEqual(44);
    expect(checks.animations).toBe(0);
    expect(checks.images).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("autoplay bloqueado mantém o primeiro quadro e oferece um único play com áudio", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play;
    let first = true;
    HTMLMediaElement.prototype.play = function () {
      if (first) {
        first = false;
        return Promise.reject(
          new DOMException("Autoplay bloqueado", "NotAllowedError"),
        );
      }
      return original.call(this);
    };
  });
  await page.goto(url);
  const movie = page.locator("video");
  await expect(
    page.getByRole("button", { name: "Reproduzir com som" }),
  ).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Retomar vídeo" })).toHaveCount(
    0,
  );
  await expect(movie).toHaveAttribute("playsinline", "");
  expect(
    await movie.evaluate((v: HTMLVideoElement) => ({
      loop: v.loop,
      muted: v.muted,
      time: v.currentTime,
      poster: v.poster.endsWith("primeiro-quadro.webp"),
    })),
  ).toEqual({ loop: false, muted: false, time: 0, poster: true });
  await page.getByRole("button", { name: "Reproduzir com som" }).click();
  await expect
    .poll(() => movie.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.1);
  await page.getByRole("button", { name: "Pausar vídeo" }).click();
  expect(await movie.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.getByRole("button", { name: "Silenciar vídeo" }).click();
  expect(await movie.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  await page.getByRole("button", { name: "Ativar som" }).click();
  await page.getByRole("button", { name: "Retomar vídeo" }).click();
  expect(await movie.evaluate((v: HTMLVideoElement) => !v.muted)).toBe(true);
  await page.getByRole("button", { name: "Pular vídeo" }).click();
  await expect(page.locator('[data-phase="open"]')).toHaveCount(1);
  await expect(page.locator("video, audio")).toHaveCount(0);
});

test("confirmação abre conversa com mensagem pronta sem enviar ou registrar presença", async ({
  page,
}) => {
  await page
    .context()
    .route("https://wa.me/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<title>Rascunho de confirmação verificado</title>",
      }),
    );
  const submissions: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") submissions.push(request.url());
  });
  await page.goto(url);
  await page.getByRole("button", { name: "Pular vídeo" }).click();
  const confirmation = page.getByRole("link", {
    name: "Confirmar presença",
    exact: true,
  });
  await confirmation.focus();
  const opened = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  const popup = await opened;
  await expect(popup).toHaveURL(confirmationUrl(WHATSAPP_RESPONSAVEL)!);
  const draft = new URL(popup.url());
  expect(draft.pathname).toBe("/" + WHATSAPP_RESPONSAVEL);
  expect(draft.searchParams.get("text")).toBe(
    "Olá! 💖 Confirmo minha presença na festa de 4 anos da Melinda! 🎀",
  );
  await expect(page).toHaveURL(url);
  expect(submissions).toEqual([]);
  await popup.close();
});

test("pin abre o lugar fornecido no Google Maps em outra aba", async ({
  page,
}) => {
  await page.context().route("https://www.google.com/maps/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<title>Destino do mapa verificado</title>",
    }),
  );
  await page.goto(url);
  await page.getByRole("button", { name: "Pular vídeo" }).click();
  const map = page.getByRole("link", {
    name: "Ver localização do Dream Magic no Google Maps",
  });
  await map.focus();
  const opened = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  const popup = await opened;
  await expect(popup).toHaveURL(MAPS_URL);
  await expect(page).toHaveURL(url);
  await popup.close();
});

test("contagem respeita as 19h de Brasília e termina sem números negativos", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-01-11T21:59:58Z") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Pular vídeo" }).click();
  const count = page.getByLabel("Contagem regressiva");
  await expect(count.locator("strong")).toHaveText(["00", "00", "00", "02"]);
  await page.clock.runFor(2100);
  await expect(
    page.getByText("Chegou o grande dia! Vamos celebrar a Melinda!"),
  ).toBeVisible();
  await expect(count).toHaveCount(0);
});

test("área invisível acompanha o contain e congela o quadro durante os 650 ms", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  const movie = page.locator("video");
  await expect
    .poll(() => movie.evaluate((v: HTMLVideoElement) => v.readyState))
    .toBeGreaterThanOrEqual(2);
  await expect(
    page.getByRole("button", { name: "Abrir o convite", exact: true }),
  ).toHaveCount(0);
  await movie.evaluate((v: HTMLVideoElement) => {
    v.pause();
    v.currentTime = 33.7;
  });
  const hotspot = page.getByRole("button", {
    name: "Abrir o convite",
    exact: true,
  });
  await expect(hotspot).toBeVisible();
  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
    { width: 900, height: 430 },
  ]) {
    await page.setViewportSize(size);
    await expect
      .poll(async () => {
        const bounds = (await hotspot.boundingBox())!;
        const dim = await movie.evaluate((v: HTMLVideoElement) => ({
          w: v.videoWidth,
          h: v.videoHeight,
        }));
        const scale = Math.min(size.width / dim.w, size.height / dim.h);
        const w = dim.w * scale,
          h = dim.h * scale;
        return Math.max(
          Math.abs(bounds.x - ((size.width - w) / 2 + w * VIDEO_HOTSPOT.left)),
          Math.abs(bounds.y - ((size.height - h) / 2 + h * VIDEO_HOTSPOT.top)),
          Math.abs(bounds.width - w * VIDEO_HOTSPOT.width),
          Math.abs(bounds.height - h * VIDEO_HOTSPOT.height),
        );
      })
      .toBeLessThan(1);
  }
  await hotspot.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-phase="revealing"]')).toHaveCount(1);
  const frozen = await movie.evaluate((v: HTMLVideoElement) => ({
    paused: v.paused,
    time: v.currentTime,
  }));
  expect(frozen.paused).toBe(true);
  expect(frozen.time).toBeCloseTo(33.7, 1);
  await expect(page.locator('[data-phase="open"]')).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Melinda", exact: true }),
  ).toBeFocused();
  await expect(page.locator("video, audio")).toHaveCount(0);
  await expect(page).toHaveURL(url);
});

test("arquivo completo abre automaticamente no fim sem repetir a cena final", async ({
  page,
}) => {
  await page.goto(url);
  const movie = page.locator("video");
  await expect
    .poll(() => movie.evaluate((v: HTMLVideoElement) => v.duration))
    .toBeGreaterThan(36);
  expect(await movie.getAttribute("src")).toBe(VIDEO_SRC);
  // Reproduz o último trecho real, deixando o navegador disparar ended.
  await movie.evaluate((v: HTMLVideoElement) => {
    v.currentTime = v.duration - 0.6;
  });
  await page
    .getByRole("button", {
      name: /Reproduzir com som|Retomar vídeo|Pausar vídeo/,
    })
    .evaluate((button: HTMLButtonElement) => {
      const v = document.querySelector("video")!;
      if (v.paused) button.click();
    });
  await expect(page.locator('[data-phase="open"]')).toHaveCount(1);
  await expect(page.locator("video, audio")).toHaveCount(0);
});

test("falha de mídia dá acesso imediato aos dados da festa", async ({
  page,
}) => {
  await page.route(`**${VIDEO_SRC}`, (route) => route.abort("failed"));
  await page.goto(url);
  await expect(page.locator('[data-phase="open"]')).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Melinda", exact: true }),
  ).toBeVisible();
  await expect(page.locator("video")).toHaveCount(0);
});

test("vídeo sem resposta libera o conteúdo mesmo sem evento de erro", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLVideoElement.prototype.play = () => new Promise<void>(() => {});
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-phase="open"]')).toHaveCount(1, {
    timeout: 14000,
  });
  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.locator("h1").first()).toBeVisible();
});
