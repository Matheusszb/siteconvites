import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
const preview = origin + "/previa/ana-carolina";
test.setTimeout(45000);

for (const width of [360, 390, 768, 1440]) {
  test(`convite acessível, presentes e confirmação sem gravação em ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [],
      writes: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.method() === "POST" && request.url().startsWith(origin))
        writes.push(request.url());
    });
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(preview);
    await expect(page).toHaveTitle("Ana Carolina · Prévia dos 15 anos");
    await expect(page.locator("main").locator("..")).toHaveAttribute(
      "inert",
      "",
    );
    await expect(page.locator("audio")).toHaveCount(1);
    const opening = page.getByRole("button", {
      name: "Toque no laço para abrir",
    });
    await expect(opening).toBeEnabled();
    await opening.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Ana Carolina", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("region", { name: "Abertura do convite de Ana Carolina" }),
    ).toHaveCount(0);
    await expect(page.locator("time")).toHaveText("24 de abril de 2027");
    await expect(
      page.getByText("sábado", { exact: false }).first(),
    ).toContainText("20:30");
    const directions = page.getByRole("link", { name: "Como chegar" });
    const href = await directions.getAttribute("href");
    expect(new URL(href!).searchParams.get("query")).toContain(
      "Av. de Santa Cruz, 5656",
    );
    await expect(directions).toHaveAttribute("target", "_blank");
    await expect(
      page.getByTitle("Mapa do local da festa de Ana Carolina"),
    ).toHaveAttribute("src", /output=embed/);
    await expect(
      page.getByLabel("Contagem regressiva").locator("strong").first(),
    ).not.toHaveText("–");
    await expect(
      page.getByText("Short/calça: G", { exact: true }),
    ).toBeVisible();
    for (const category of [
      "Calçados",
      "Perfumes",
      "Hidratantes",
      "Acessórios",
    ])
      await page.locator("summary").filter({ hasText: category }).click();
    await expect(
      page.getByText("Sandália: 37/38", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Tododia Ameixa e Baunilha", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Cuide-se Bem Deleite 400 ml", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Preferência pela cor prata.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Existem noites que são especiais... e existem noites que parecem ter saído de um conto de fadas.",
        { exact: false },
      ),
    ).toBeVisible();
    await expect(page.getByText("16872374764", { exact: true })).toBeVisible();
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin });
    await page.getByRole("button", { name: "Copiar chave Pix" }).click();
    await expect(page.getByText("Chave copiada!")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("16872374764");
    for (const name of ["Confirmar presença", "Confirmar pelo WhatsApp"]) {
      const link = page.getByRole("link", { name, exact: true });
      const target = new URL((await link.getAttribute("href"))!);
      expect(target.origin + target.pathname).toBe("https://wa.me/5521997697320");
      expect(target.searchParams.get("text")).toContain("Ana Carolina");
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
    expect(writes).toEqual([]);
  });
}

test("envelope completa a animação e agenda exporta o instante correto", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(preview);
  await expect(page.locator("video")).toHaveCount(1);
  await page.getByRole("button", { name: "Toque no laço para abrir" }).click();
  await expect
    .poll(
      () =>
        page.locator("video").evaluate((video: HTMLVideoElement) => ({
          paused: video.paused,
          error: video.error?.code ?? 0,
          currentTime: video.currentTime,
        })),
      { timeout: 3000 },
    )
    .toMatchObject({ paused: false, error: 0 });
  await expect(
    page.getByRole("button", { name: "Pular abertura" }),
  ).toBeVisible();
  const film = await page.locator("video").evaluateHandle((video: HTMLVideoElement) => video);
  await expect
    .poll(() => film.evaluate((video) => video.currentTime), { timeout: 7000 })
    .toBeGreaterThan(3);
  await expect(page.locator('[data-film="true"]')).toHaveCSS("opacity", "1");
  await expect(
    page.getByRole("heading", { name: "Ana Carolina", exact: true }),
  ).toBeFocused({ timeout: 10000 });
  expect(await film.evaluate((video) => video.ended)).toBe(true);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Salvar na agenda" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("ana-carolina-15-anos.ics");
  const value = await readFile((await file.path())!, "utf8");
  expect(value).toContain("DTSTART:20270424T233000Z");
  await page.getByRole("button", { name: "Pausar efeitos" }).click();
  await expect(
    page.getByRole("button", { name: "Retomar efeitos" }),
  ).toHaveAttribute("aria-pressed", "false");
});
