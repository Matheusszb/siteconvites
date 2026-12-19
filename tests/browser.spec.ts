import { test, expect } from "@playwright/test";
const origin = "http://127.0.0.1:3000";
test.setTimeout(150000);
test("o áudio tenta iniciar ao carregar e o primeiro toque dispensa abrir o lacre", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play;
    const probe = { attempts: 0, allowed: false };
    Object.assign(window, { musicAutoplayProbe: probe });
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
  });
  await page.goto(origin + "/previa/ana-laura-e-joao-victor");
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.get(window, "musicAutoplayProbe").attempts),
    )
    .toBeGreaterThan(0);
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await page.evaluate(
    () => (Reflect.get(window, "musicAutoplayProbe").allowed = true),
  );
  await page.mouse.click(12, 120);
  await expect(
    page.getByRole("button", { name: "Pausar música" }),
  ).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await page.getByRole("button", { name: "Pausar música" }).click();
  await page.mouse.click(12, 120);
  await expect
    .poll(() =>
      page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused),
    )
    .toBe(true);
});
test("a música do casamento começa no lacre e permite pausar e tentar novamente", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const url = origin + "/previa/ana-laura-e-joao-victor";
  await page.goto(url);
  await page.getByRole("button", { name: "Toque no lacre para abrir" }).click();
  await expect
    .poll(() =>
      page
        .locator("audio")
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0);
  await expect(
    page.getByRole("button", { name: "Pausar música" }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "", {
    timeout: 12000,
  });
  await expect
    .poll(() =>
      page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused),
    )
    .toBe(false);
  await page.getByRole("button", { name: "Pausar música" }).click();
  await expect
    .poll(() =>
      page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused),
    )
    .toBe(true);
  await page.reload();
  await page.locator("audio").evaluate((audio: HTMLAudioElement) => {
    audio.src = "/convites/ana-laura-e-joao-victor/ausente-no-teste.mp3";
    audio.load();
  });
  await page.getByRole("button", { name: "Tocar música" }).click();
  await expect(page.getByRole("status")).toContainText("tentar novamente");
  await page.locator("audio").evaluate((audio: HTMLAudioElement) => {
    audio.src = "/convites/ana-laura-e-joao-victor/musica.mp3";
  });
  await page.getByRole("button", { name: "Tocar música" }).click();
  await expect(
    page.getByRole("button", { name: "Pausar música" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByRole("button", { name: "Pausar música" }).click();
  await page.getByRole("button", { name: "Toque no lacre para abrir" }).click();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "", {
    timeout: 12000,
  });
  await expect
    .poll(() =>
      page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused),
    )
    .toBe(true);
});
test("Ana Laura e João Victor abrem pelo lacre e confirmam apenas no Casar.com", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2027-03-06T21:59:45Z"));
  await page.goto(origin + "/previa/ana-laura-e-joao-victor");
  const seal = page.getByRole("button", { name: "Toque no lacre para abrir" });
  await expect(seal).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await seal.press("Enter");
  await expect(page.locator("h1")).toHaveText(/Ana Laura\s*&\s*João Victor/);
  await expect(page.getByText("Sábado, às 19h00")).toBeVisible();
  await expect(page.locator(".count strong")).toHaveText([
    "00",
    "00",
    "00",
    "15",
  ]);
  await expect(page.locator("form,input")).toHaveCount(0);
  const maps = page.getByRole("link", { name: /Ver localização/ });
  await expect(maps).toHaveCount(2);
  const locations = await maps.evaluateAll((links) =>
    links.map((link) =>
      new URL((link as HTMLAnchorElement).href).searchParams.get("query"),
    ),
  );
  expect(locations).toEqual([
    "Paróquia Santa Ângela, Rua do Professor, 890 – Jardim Irajá",
    "Chácara Alegria, Rua B, 15 – Condomínio Recreio Internacional",
  ]);
  const external =
    "https://noivos.casar.com/ana-e-joao-2027-03-06#/one-page/_start";
  await page.route("https://noivos.casar.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Casar.com" }),
  );
  await page.getByRole("link", { name: "Confirmar presença" }).click();
  await expect(page).toHaveURL(external);
});
test("abertura em vídeo aceita apenas um brinde por rodada", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(origin + "/previa/eremilson-e-carlos");
  await page.evaluate(() => {
    document.addEventListener(
      "play",
      (event) => {
        const video = event.target;
        if (video instanceof HTMLVideoElement) video.playbackRate = 3;
      },
      true,
    );
  });
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await press("Viver essa experiência");
  const movie = page.locator("[data-active] video");
  for (const file of ["01-praia", "02-chegada-casa", "03-piscina-tacas"]) {
    await expect(movie).toHaveAttribute("src", new RegExp(file + "\\.mp4$"), {
      timeout: 10000,
    });
    await expect(movie).toHaveJSProperty("paused", false);
  }
  const progress = page.getByRole("progressbar");
  for (const [i, label] of [
    "Vamos ao próximo brinde",
    "Preparado para o último brinde?",
    "Revelar meu convite",
  ].entries()) {
    const toast = page.getByRole("button", {
      name: "Toque nas taças para brindar",
    });
    await expect(toast).toBeEnabled();
    await expect(movie).toHaveJSProperty("paused", true);
    await expect(progress).toHaveAttribute("aria-valuenow", String(i));
    await page.mouse.dblclick(190, 410);
    await expect(movie).toHaveAttribute("src", /04-brinde\.mp4$/);
    await expect(toast).toHaveCount(0);
    await expect(page.getByRole("button", { name: label })).toBeVisible();
    await expect(progress).toHaveAttribute("aria-valuenow", String(i + 1));
    await press(label);
  }
  await expect(movie).toHaveAttribute("src", /05-revelacao\.mp4$/);
  await expect(progress).toHaveCount(0);
  await expect(page.locator("[data-ending]")).toBeVisible();
  await expect(page.getByText("Descobrir todos os detalhes")).toBeVisible();
  await press("Rever a abertura");
  await press("Pular abertura");
  await expect(page.getByText("Descobrir todos os detalhes")).toBeVisible();
});

test("o toque inicia o vídeo mesmo com movimento reduzido e permite retomar uma cena bloqueada", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    // Simulate a browser that only grants playback inside the click handler.
    const play = HTMLVideoElement.prototype.play;
    let tapped = false;
    document.addEventListener(
      "click",
      () => {
        tapped = true;
      },
      true,
    );
    window.addEventListener("click", () => {
      tapped = false;
    });
    HTMLVideoElement.prototype.play = function () {
      if (!tapped)
        return Promise.reject(new DOMException("Blocked", "NotAllowedError"));
      return play.call(this);
    };
  });
  await page.goto(origin + "/previa/eremilson-e-carlos");
  await page.getByRole("button", { name: "Viver essa experiência" }).click();
  const movie = page.locator("[data-active] video");
  const moving = async () => {
    await expect(movie).toHaveCSS("opacity", "1");
    await expect
      .poll(() => movie.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.2);
  };
  await moving();
  await movie.evaluate((v: HTMLVideoElement) => {
    v.currentTime = v.duration - 0.2;
  });
  await page.getByRole("button", { name: "Reproduzir vídeo" }).click();
  await expect(movie).toHaveAttribute("src", /02-chegada-casa\.mp4$/);
  await moving();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.getByText("Descobrir todos os detalhes")).toBeVisible();
});

test("apresentação, acesso e prévia", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin);
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "test-results/" + name + ".png",
      animations: "disabled",
    });
  };
  for (const [width, height] of [
    [1536, 1024],
    [1024, 768],
    [844, 390],
    [375, 812],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await shot("home" + width);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.getByRole("link", { name: "Ver modelos", exact: true }).click();
  await expect(page).toHaveURL(origin + "/modelos");
  await expect(page.locator("h1")).toContainText("Modelos");
  await page.goto(origin);
  await page.getByRole("button", { name: "Próximo" }).click();
  await expect(page.locator("h1")).toContainText("cinematográfica");
  await page.getByRole("button", { name: "Próximo" }).click();
  await expect(page.locator("h1")).toContainText("convidados");
  await page.getByRole("link", { name: "Área do Cliente" }).click();
  await expect(page.locator("h1")).toContainText("Área do Cliente");
  await shot("login");
  await page.getByText("Recuperar senha").click();
  await expect(page.locator("h1")).toContainText("Recuperar senha");
  for (const path of [
    "/admin",
    "/painel",
    "/admin/clientes",
    "/admin/convites",
  ]) {
    await page.goto(origin + path);
    await expect(page).toHaveURL(/login/);
  }
  await page.goto(origin + "/c/valeria-e-thiago");
  await expect(page.locator("h1")).toContainText("indisponível");
  await page.goto(origin + "/previa/valeria-e-thiago");
  await expect(page.locator("h1")).toContainText("Valéria");
  await page.getByRole("button", { name: "Toque para abrir" }).click();
  await expect(page.locator("[data-intro]")).toHaveCount(0, { timeout: 12000 });
  await shot("cover");
  await page.getByRole("button", { name: "Confirmar Presença" }).click();
  await page.getByLabel("Seu nome completo").fill("Teste Local");
  await page.getByLabel("Aumentar").click();
  await page.getByLabel("Nome completo do acompanhante 1").fill("Teste Dois");
  await page.getByLabel("Aumentar").click();
  await page.getByLabel("Diminuir").click();
  await expect(page.getByLabel("Nome completo do acompanhante 1")).toHaveValue(
    "Teste Dois",
  );
  await expect(page.getByLabel("Nome completo do acompanhante 2")).toHaveCount(
    0,
  );
  await page.getByLabel("Seu telefone").fill("11988887777");
  await expect(page.getByLabel("Seu telefone")).toHaveValue("(11) 98888-7777");
  await shot("form");
  await page
    .getByRole("button", { name: "Confirmar minha presença", exact: true })
    .click();
  await expect(page.locator("dialog").getByRole("alert")).toContainText(
    "sem gravação",
  );
  await page.keyboard.press("Escape");
  await shot("letter");
  expect(errors).toEqual([]);
});

const url = origin + "/previa/valeria-e-thiago";
test("o botão pulsa sem mover a área de toque e respeita movimento reduzido", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + "?modo=capa");
  const trigger = page.getByRole("button", {
    name: "Confirmar Presença",
    exact: true,
  });
  await trigger.scrollIntoViewIfNeeded();
  const face = trigger.locator(".btn");
  await expect(face).toHaveCSS("animation-duration", "2.5s");
  await expect(trigger).toHaveCSS("animation-name", "none");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(face).toHaveCSS("animation-play-state", "paused");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(face).toHaveCSS("animation-name", "none");
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("atalhos, calendário e endereço no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + "?modo=capa");
  await page.getByRole("link", { name: "Ver detalhes do casamento" }).click();
  const links = page.getByRole("navigation", { name: "Atalhos do convite" });
  await links.getByRole("link", { name: "Data" }).click();
  await expect(page.locator("#data")).toBeFocused();
  const month = page.getByRole("button", { name: "Ver calendário" });
  await month.click();
  const dates = page.getByRole("img", {
    name: /janeiro de 2027, casamento no dia 16/,
  });
  await expect(dates).toBeVisible();
  await expect(dates.locator("span:has(svg)")).toHaveText("16");
  await page.getByRole("button", { name: "Fechar calendário" }).click();
  await expect(month).toHaveAttribute("aria-expanded", "false");
  await links.getByRole("link", { name: "Local" }).click();
  await expect(page.locator("#local")).toBeFocused();
  await page.getByRole("button", { name: "Copiar endereço" }).click();
  await expect(
    page.getByRole("button", { name: /Endereço copiado|Selecione e copie/ }),
  ).toBeVisible();
  await links.getByRole("link", { name: "Presença" }).click();
  await expect(page.locator("#presenca")).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Confirmar Presença" }),
  ).toBeInViewport();
  await page.getByRole("link", { name: "Voltar ao início" }).click();
  await expect(page.locator("#capa")).toBeFocused();
  await expect(page.locator("h1")).toBeInViewport();
});
test("envelope, capa e quadro para o Kling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await expect(page.locator("audio,[data-music]")).toHaveCount(0);
  await expect(page.locator("video")).toHaveAttribute("src", /abertura.mp4$/);
  await expect(page.locator("video")).toHaveJSProperty("loop", false);
  await expect(page.locator("video")).toHaveJSProperty("playsInline", true);
  await page.getByRole("button", { name: "Toque para abrir" }).press("Enter");
  await expect(page.locator("[data-intro]")).toHaveCount(0, { timeout: 12000 });
  await expect(page.locator("h1")).toBeInViewport();
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [412, 915],
    [844, 390],
    [768, 1024],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(page.locator("h1")).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator("[data-cover] time")).toBeInViewport({
      ratio: 0.99,
    });
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(url + "?modo=quadro");
  await expect(
    page.locator("button:visible,a:visible,dialog:visible"),
  ).toHaveCount(0);
  await expect(page.locator("[data-cover] img")).toHaveCount(5);
  expect(await page.locator("[data-cover]").boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 360,
    height: 640,
  });
  await expect(page.locator("meta[name=robots]").first()).toHaveAttribute(
    "content",
    /noindex/,
  );
});
test("data de Brasília, localização e agenda", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-16T14:29:59Z"));
  await page.goto(url + "?modo=capa");
  await expect(page.locator(".count strong").last()).toHaveText("01");
  await page.clock.setFixedTime(new Date("2027-01-16T14:30:00Z"));
  await expect(page.getByText("Chegou o nosso grande dia!")).toBeVisible();
  const href = await page
    .getByRole("link", { name: /Como chegar/i })
    .getAttribute("href");
  expect(new URL(href!).searchParams.get("query")).toBe(
    "Restaurante Bodegon, Estrada da Boiada, 2260 – Aquários, Vinhedo – SP",
  );
  const download = page.waitForEvent("download", { timeout: 10000 });
  await page.getByRole("button", { name: /Salvar na agenda/i }).click();
  expect((await download).suggestedFilename()).toBe("valeria-e-thiago.ics");
});
test("formulário em tela estreita valida grupos sem enviar a prévia", async ({
  page,
}) => {
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") writes.push(r.url());
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(url + "?modo=capa");
  await page.getByRole("button", { name: /Confirmar Presença/i }).click();
  const dialog = page.locator("dialog[open]");
  const more = dialog.getByLabel("Aumentar");
  const submit = dialog.getByRole("button", {
    name: /Confirmar minha presença/i,
  });
  const tel = dialog.getByLabel("Seu telefone");
  const inputs = dialog.getByRole("textbox");
  await inputs.first().fill("99");
  await tel.fill("11988887777");
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("seu nome");
  await expect(inputs.first()).toBeFocused();
  await inputs.first().fill("Ana Souza");
  await tel.fill("1198");
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("telefone com DDD");
  await expect(tel).toBeFocused();
  await tel.fill("11988887777");
  for (const n of [1, 2, 3, 5, 20]) {
    while ((await inputs.count()) < n + 1) await more.click();
    await expect(inputs).toHaveCount(n + 1);
    await expect(inputs.first()).toHaveValue("Ana Souza");
    if (n === 2) {
      await tel.fill("+55 (32) 98888-7777");
      await expect(tel).toHaveValue("(32) 98888-7777");
      await inputs.nth(1).fill("Teste 2");
      await submit.click();
      await expect(dialog.getByRole("alert")).toContainText("acompanhante 1");
      await expect(inputs.nth(1)).toBeFocused();
      await inputs.nth(1).fill("João Gonçalves");
      await submit.click();
      await expect(dialog.getByRole("alert")).toContainText("sem gravação");
      await tel.fill("11988887777");
    }
    if (n === 3) {
      await submit.click();
      expect(await inputs.nth(2).evaluate((el) => el.matches(":invalid"))).toBe(
        true,
      );
    }
    for (let i = 1; i < n; i++)
      await inputs.nth(i).fill("Teste " + String.fromCharCode(65 + i));
    await submit.click();
    await expect(dialog.getByRole("alert")).toContainText("sem gravação");
    await expect(dialog.locator("[data-receipt], [data-shape]")).toHaveCount(0);
    await expect(submit).toBeEnabled();
    await expect(tel).toHaveValue("(11) 98888-7777");
    expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
      true,
    );
  }
  await expect(more).toBeDisabled();
  expect(writes).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("três brindes e revisão sem gravação na prévia móvel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().startsWith(origin + "/previa/"))
      writes.push(r.url());
  });
  await page.goto(origin + "/previa/eremilson-e-carlos");
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await press("Ver sem vídeos");
  await expect(page.locator("[data-active] video")).toHaveCount(0);
  for (const label of [
    "Vamos ao próximo brinde",
    "Preparado para o último brinde?",
    "Revelar meu convite",
  ]) {
    await press("Toque nas taças para brindar");
    await press(label);
  }
  await press("Descobrir todos os detalhes");
  const pin = "-3.851714%2C-38.391689";
  const map = page.getByTitle("Mapa da casa de praia em Porto das Dunas");
  await expect(map).toBeVisible();
  await expect(map).toHaveAttribute(
    "src",
    "https://maps.google.com/maps?q=" + pin + "&z=16&hl=pt-BR&output=embed",
  );
  await expect(
    page.getByText("Via Local, 19, Casa, Aquiraz, Ceará 61700-000"),
  ).toBeVisible();
  for (const [name, href] of [
    [
      "Google Maps",
      "https://www.google.com/maps/dir/?api=1&destination=" + pin,
    ],
    ["Waze", "https://www.waze.com/ul?ll=" + pin + "&navigate=yes"],
    ["Apple Maps", "https://maps.apple/p/.VFtgGsMUtPR9C"],
  ]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      href,
    );
  }
  await press("Toque para descobrir");
  await expect(
    page.getByText("Sua presença já é um grande presente!"),
  ).toBeVisible();
  await press("Confirmar minha presença");
  const modal = page.getByRole("dialog");
  await modal.getByLabel("Nome completo").fill("Ana Silva");
  await modal.getByLabel("Número de WhatsApp").fill("11988887777");
  await modal.getByRole("combobox").selectOption("2");
  await modal.getByLabel("Nome do acompanhante 1").fill("Pedro Silva");
  await modal.getByLabel("Ainda vou decidir.").check();
  await press("Revisar dados");
  await expect(modal).toContainText("Pedro Silva");
  await press("Simular confirmação");
  await expect(modal).toContainText("SEM VALIDADE");
  const download = page.waitForEvent("download");
  await press("Salvar ingresso");
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
  expect(writes).toEqual([]);
});
