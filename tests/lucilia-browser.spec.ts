import { test, expect } from "@playwright/test";
const url = "http://127.0.0.1:3000/previa/lucilia-e-pedro-henrique";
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
    await page
      .getByRole("button", { name: "Toque no lacre para abrir o convite" })
      .press("Enter");
    await expect(page.locator("#couple-name")).toBeFocused();
    await expect(page.locator("[inert]")).toHaveCount(0);
    await page
      .getByRole("button", { name: "Copiar chave Pix", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Chave copiada!" }),
    ).toBeVisible();
    expect(await page.locator("html").getAttribute("data-copied")).toBe(
      "64999954519",
    );
    const galleryTrigger = page.getByRole("button", {
      name: "Ampliar fotografia 1 de 9",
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
      "2 / 9",
    );
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("dialog[open] p[aria-live=polite]")).toHaveText(
      "1 / 9",
    );
    await page.keyboard.press("Escape");
    await expect(galleryTrigger).toBeFocused();
    await page.locator("#lp-name").fill("Ana Silva");
    await page.locator("#lp-phone").fill("11988887777");
    await page.getByRole("radio", { name: "Sim, com alegria!" }).check();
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
