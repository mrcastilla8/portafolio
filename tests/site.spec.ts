import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const mobile of [false, true]) {
  const name = mobile ? "movil" : "escritorio";
  test(name, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 960 },
      hasTouch: mobile,
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const mode of ["claro", "oscuro"]) {
      await expect(page.locator("html")).toHaveAttribute("data-tema", mode);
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
    if (mobile) {
      const menu = page.getByRole("button", { name: "Menú" });
      await menu.tap();
      await expect(page.locator("nav")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
    }
    const cta = page.getByText("Explorar proyectos");
    await cta.hover();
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
  await page.close();
});
