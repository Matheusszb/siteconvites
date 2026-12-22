import { test, expect } from "@playwright/test";
const origin = "http://127.0.0.1:3000";
const preview = origin + "/previa/yasmin";
test.setTimeout(45000);

for (const viewport of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 1000 },
]) {
  test(`envelope, leitura, mapa pendente e formulário em ${viewport.width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    const writes: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.method() === "POST") writes.push(request.url());
    });
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(preview);
    await expect(page).toHaveTitle("Yasmym · Prévia dos 15 anos");
    await expect(page.locator("main").locator("..")).toHaveAttribute(
      "inert",
      "",
    );
    await expect(page.locator("video, audio")).toHaveCount(0);
    const bow = page.getByRole("button", { name: "Toque no laço para abrir" });
    await expect(bow).toBeEnabled();
    await bow.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Yasmym", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("region", { name: "Abertura do convite de Yasmym" }),
    ).toHaveCount(0);
    await expect(page.locator("time")).toHaveText("20 de fevereiro de 2027");
    await expect(
      page.getByRole("button", { name: "Como chegar" }),
    ).toBeDisabled();
    await expect(page.locator('a[href*="maps"]')).toHaveCount(0);
    await expect(
      page.getByText("Roupas tamanho M", { exact: true }),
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
  ).toHaveAttribute("data-stage", "opening");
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

test("convite público exige cadastro ativo e administração continua protegida", async ({
  request,
}) => {
  const response = await request.get(origin + "/c/yasmin");
  expect(response.status()).toBe(404);
  const admin = await request.get(origin + "/admin");
  expect(admin.url()).toContain("/login");
});
