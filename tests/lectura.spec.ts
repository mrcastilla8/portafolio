import { test, expect } from "@playwright/test";
import { projects, casePath } from "../src/content";
test("Las guías retroceden y ofrecen los pasos completos en móvil", async ({
  page,
}) => {
  for (const p of projects) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(casePath(p));
    const steps = page.locator(".sequence > li");
    await expect(steps).toHaveCount(4);
    for (const i of [0, 2, 3, 1]) {
      await steps
        .nth(i)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await expect(steps.nth(i)).toHaveAttribute("data-active", "true");
      if (p.slug !== "live-whisper")
        await expect(page.locator(".stage-art .story-art")).toHaveAttribute(
          "data-step",
          String(i),
        );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".narrative")).toHaveAttribute(
      "data-guided",
      "false",
    );
    await expect(page.locator(".sequence [data-active]")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("El relleno sigue el desplazamiento y llega al final en Contacto", async ({
  page,
}) => {
  for (const [width, height, path] of [
    [1480, 730, "/"],
    [390, 844, "/"],
    [1440, 900, casePath(projects[2])],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const bar = page.getByRole("progressbar", {
      name: "Progreso en la página",
    });
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await expect(bar.locator("i")).toHaveCount(0);
    if (path === "/") {
      const menu = page.getByRole("button", { name: "Menú" });
      if (await menu.isVisible()) await menu.click();
      await page
        .getByRole("navigation")
        .getByRole("link", { name: "Contacto", exact: true })
        .click();
      await expect(bar).toHaveAttribute("aria-valuenow", "100");
      await expect(page.locator("#contacto h2")).toBeInViewport();
    }
    for (const part of [1, 0.5, 0.25, 1, 0]) {
      await page.evaluate((t) => {
        const target = document.querySelector("#contacto")?.parentElement;
        const bottom = document.documentElement.scrollHeight - innerHeight;
        const end = target
          ? Math.min(bottom, target.getBoundingClientRect().top + scrollY - 85)
          : bottom;
        scrollTo({ top: t * end, behavior: "instant" });
      }, part);
      await expect
        .poll(() =>
          bar.evaluate(
            (el) =>
              el.querySelector("span")!.getBoundingClientRect().width /
              el.getBoundingClientRect().width,
          ),
        )
        .toBeCloseTo(part, 2);
    }
  }
});
test("Regreso desde un caso y acceso directo a Contacto sin almacenamiento", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("denegado");
      },
    }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contacto");
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "100",
  );
  await page.goto(casePath(projects[2]));
  await expect(page.locator(".narrative")).toHaveAttribute(
    "data-guided",
    "false",
  );
  await page.locator(".back").click();
  await expect(page.locator("#proyectos h2")).toBeInViewport();
});
test("Se conserva la selección del carrusel al volver", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#enfoque");
  await expect(page.locator("#enfoque h2")).toBeInViewport();
  await page.goto(casePath(projects[2]) + "#demostracion");
  await page.locator(".back").click();
  await expect(page.locator(".pages button").nth(2)).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(page.locator(".resume")).toBeVisible();
});
