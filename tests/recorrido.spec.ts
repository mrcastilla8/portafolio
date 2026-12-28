import { test, expect, type Page } from "@playwright/test";
async function advance(page: Page, fraction: number) {
  await page.locator("#proyectos").evaluate((panel, t) => {
    const track = panel.parentElement!;
    window.scrollBy({
      top:
        track.getBoundingClientRect().top -
        85 +
        (track.offsetHeight - panel.getBoundingClientRect().height) * t,
      behavior: "instant",
    });
  }, fraction);
}
test("Recorrido reversible, pausa, regreso y reanudación explícita", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#proyectos");
  await expect(page.locator(".scene[data-pinned]")).toHaveCount(4);
  await expect(page.locator(".method-index")).toHaveCSS("position", "sticky");
  const pages = page.locator(".pages button");
  const resume = page.getByRole("button", { name: "Reanudar recorrido" });
  await expect
    .poll(async () =>
      Math.round((await page.locator("#proyectos").boundingBox())!.y),
    )
    .toBe(85);
  await advance(page, 0.25);
  await expect(pages.nth(1)).toHaveAttribute("aria-current", "true");
  await advance(page, 0.1);
  await expect(pages.first()).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".progress")).toContainText("0 de 6");
  await pages.nth(2).click();
  await expect(resume).toBeVisible();
  await page
    .locator("#contacto")
    .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator("#contacto h2")).toBeInViewport();
  await page
    .locator("#proyectos")
    .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  await expect(pages.nth(2)).toHaveAttribute("aria-current", "true");
  await page.locator(".editorial .btn").click();
  await expect(page.locator("#arquitectura")).toBeAttached();
  await page.goBack();
  await expect(resume).toBeVisible();
  await resume.focus();
  await page.keyboard.press("Enter");
  await expect(pages.nth(2)).toBeFocused();
  await expect(pages.nth(2)).toHaveAttribute("aria-current", "true");
  await advance(page, 0.93);
  await expect(pages.last()).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".progress")).toContainText("1 de 6");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-pinned]")).toHaveCount(0);
});
test("Sin fijación en móvil y con poco alto útil", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [900, 960],
    [1280, 400],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator("#proyectos")).not.toHaveCSS(
      "position",
      "sticky",
    );
    await page.locator(".pages button").nth(1).click();
    await expect(page.locator(".resume")).toHaveCount(0);
  }
});
