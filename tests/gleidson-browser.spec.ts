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

test("abertura usa camadas 3D, permite pular e mantém o áudio sob controle", async ({
  page,
}) => {
  await page.goto(preview, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Toque no lacre para abrir o convite" })
    .click();
  await expect(
    page.getByRole("button", { name: "Pular abertura" }),
  ).toBeVisible();
  expect(
    await page
      .locator('img[class*="envelopeFlap"]')
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toContain("flap-open");
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator("#couple")).toBeFocused();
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
