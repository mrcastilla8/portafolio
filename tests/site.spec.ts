import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [width, height, name] of [
  [320, 640, "compacto"],
  [390, 844, "movil"],
  [768, 1024, "tableta"],
  [1440, 960, "escritorio"],
] as const) {
  const mobile = width <= 900;
  const reduced = width === 390 || width === 1440;
  test(name, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: mobile,
      colorScheme: "light",
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const mode of ["claro", "oscuro"]) {
      await expect(page.locator("html")).toHaveAttribute("data-tema", mode);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(document.getAnimations().map((a) => a.finished));
      });
      await expect(page.locator("html")).toHaveCSS(
        "scroll-behavior",
        reduced ? "auto" : "smooth",
      );
      await expect(page.locator(".pipeline li")).toHaveCount(4);
      await expect(page.locator(".hero .actions")).toBeInViewport({ ratio: 1 });
      if (mobile)
        expect(
          (await page.locator("aside").boundingBox())!.height,
        ).toBeLessThan(270);
      if (width === 1440 && mode === "oscuro")
        await page
          .locator("aside")
          .screenshot({ path: "evidencias/esquema.png" });
      await page.screenshot({
        path: "evidencias/" + name + "-" + mode + ".png",
        fullPage: true,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
      if (mode === "claro") {
        await page.getByRole("button", { name: "Usar tema oscuro" }).click();
        await page.reload();
      }
    }
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await expect(page).toHaveURL(/#contenido$/);
    await page.keyboard.press("Tab");
    await expect(page.locator(".hero a").first()).toBeFocused();
    if (mobile) {
      const menu = page.getByRole("button", { name: "Menú" });
      await menu.tap();
      await expect(page.locator("nav")).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(page.locator("nav a").first()).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(menu).toBeFocused();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await menu.tap();
      await page.getByRole("link", { name: "Proyectos", exact: true }).tap();
      await expect(page.locator("#proyectos")).toBeFocused();
      await expect(page.locator("nav")).toBeHidden();
      await page.locator("footer a").click();
    }
    const cta = page.getByText("Explorar proyectos");
    await cta.hover();
    if (reduced) {
      await page.mouse.down();
      await expect(cta).toHaveCSS("outline-style", "solid");
      await expect(cta).toHaveCSS("transform", "none");
      await page.mouse.move(1, 1);
      await page.mouse.up();
    }
    await cta.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#proyectos$/);
    await page.locator("footer a").click();
    await page.getByText("Contactar", { exact: true }).click();
    await expect(page).toHaveURL(/#contacto$/);
    expect(errors).toEqual([]);
    await page.close();
  });
}
test("contenido sin JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".row")).toHaveCount(3);
  await expect(page.locator(".pipeline li")).toHaveCount(4);
  await page.close();
});
