import { test, expect } from "@playwright/test";
import { projects, casePath, profile } from "../src/content";
for (const reduced of [true, false]) {
  test("Exploración y regreso " + reduced, async ({ browser }) => {
    const page = await browser.newPage({
      hasTouch: true,
      viewport: { width: reduced ? 390 : 1440, height: 900 },
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(casePath(projects[0]));
    const stages = page.locator(".pipeline button");
    await stages.nth(1).press("Enter");
    await expect(page.locator(".signal-note")).toContainText("16 kHz");
    await stages.last().tap();
    await expect(stages.last()).toHaveAttribute("aria-pressed", "true");
    await page.locator(".wave").tap({ position: { x: 15, y: 30 } });
    await expect(stages.first()).toHaveAttribute("aria-pressed", "true");
    await page.goto("/?esculturas=0");
    const photo = page.locator(".photo").first();
    await photo.tap();
    const modal = page.locator("dialog[open]");
    await modal.getByLabel("Anterior").tap();
    await expect(modal).toContainText("6 de 6");
    await page.keyboard.press("ArrowRight");
    await modal.getByLabel("Siguiente").tap();
    await expect(modal).toContainText("2 de 6");
    await modal.getByText("Ver al 100 %").tap();
    await expect(modal.locator("img")).toHaveClass("original");
    await page.keyboard.press("Escape");
    await expect(photo).toBeFocused();
    const names = await page
      .locator(".capture")
      .evaluateAll((els) =>
        els.map((el) => getComputedStyle(el).viewTransitionName),
      );
    expect(names).toEqual([reduced ? "none" : "foto-live-whisper"]);
    await page.locator(".collection .btn").first().click();
    await expect(page).toHaveURL(casePath(projects[0]));
    await expect(page.locator(".capture")).toHaveCSS(
      "view-transition-name",
      names[0],
    );
    await page
      .getByRole("button", { name: "Arquitectura", exact: true })
      .click();
    const radios = page.getByRole("radio");
    await radios.first().focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
    await expect(radios.nth(3)).toBeChecked();
    expect(
      await page
        .locator(".blueprint")
        .evaluate(
          (el) =>
            el
              .getAnimations({ subtree: true })
              .filter(
                (a) => a instanceof CSSAnimation && a.animationName === "flow",
              ).length,
        ),
    ).toBeLessThanOrEqual(reduced ? 0 : 2);
    await page.goBack();
    await expect(photo).toBeVisible();
    expect(errors).toEqual([]);
    await page.context().close();
  });
}
test("Correo confirmado y denegado", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          document.title = value;
        },
      },
    }),
  );
  const button = page.locator(".copy button");
  await button.click();
  await expect(page).toHaveTitle(profile.email);
  await expect(button).toHaveText("¡Copiado!");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await button.click();
  await expect(page.locator(".copy input")).toHaveValue(profile.email);
  await expect(button).toHaveText("Copiar correo");
});
