import { test, expect } from "@playwright/test";
const origin = "http://127.0.0.1:3000";
test.setTimeout(150000);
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
  await page.getByRole("button", { name: "Ver experiência" }).click();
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
  await page.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(page.locator("dialog").getByRole("alert")).toContainText(
    "sem gravação",
  );
  await page.keyboard.press("Escape");
  await shot("letter");
  expect(errors).toEqual([]);
});
