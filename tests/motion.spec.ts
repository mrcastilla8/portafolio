import { expect, test as base } from "@playwright/test";

const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await use(page);
    expect(errors).toEqual([]);
  },
});

for (const reduced of [false, true]) {
  test(
    "Entrada, acciones y tema · " + (reduced ? "reducido" : "normal"),
    async ({ page }) => {
      await page.emulateMedia({
        colorScheme: "light",
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      await page.addInitScript(() => {
        document.addEventListener("animationstart", (e) => {
          if (!["enter", "arrive"].includes(e.animationName)) return;
          const el = e.target as HTMLElement;
          Object.assign(el, {
            entry: {
              initial: Number(getComputedStyle(el).opacity),
              delay: getComputedStyle(el).animationDelay,
            },
          });
        });
      });
      await page.goto("/?esculturas=0");
      const blocks = page.locator(".hero > div > *, .hero > figure");
      await expect(blocks).toHaveCount(6);
      await page.evaluate(async () => {
        await Promise.all(document.getAnimations().map((a) => a.finished));
      });
      const states = await blocks.evaluateAll((nodes) =>
        nodes.map((el) => ({
          ...((
            el as HTMLElement & { entry?: { initial: number; delay: string } }
          ).entry ?? { initial: 1, delay: null }),
          opacity: getComputedStyle(el).opacity,
          transform: getComputedStyle(el).transform,
        })),
      );
      expect(states.map((s) => s.delay)).toEqual(
        reduced
          ? Array(6).fill(null)
          : ["0s", "0.06s", "0.35s", "0.35s", "0.43s", "0.1s"],
      );
      for (const state of states) {
        if (!reduced) expect(state.initial).toBeLessThan(1);
        expect(state.opacity).toBe("1");
        expect(state.transform).toBe("none");
      }
      const theme = page.locator(".theme");
      await theme.focus();
      await page.evaluate(() => scrollTo({ top: 500, behavior: "instant" }));
      const before = await page.evaluate(() => scrollY);
      expect(before).toBeGreaterThan(0);
      await page.evaluate(() => {
        window.addEventListener("animationstart", (e) => {
          if (e.animationName === "tema") performance.mark("cambio-tema");
        });
      });
      await page.keyboard.press("Space");
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(13, 39, 79)",
      );
      await expect
        .poll(() =>
          page.evaluate(
            () => performance.getEntriesByName("cambio-tema").length,
          ),
        )
        .toBe(reduced ? 0 : 1);
      expect(await page.evaluate(() => scrollY)).toBe(before);
      await expect(theme).toBeFocused();
      const photo = page.locator(".collection .photo").first();
      await page.evaluate(async () => {
        await Promise.allSettled(
          document.getAnimations().map((a) => a.finished),
        );
      });
      await photo.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      const frame = photo.locator(".capture");
      // Las coordenadas de ventana cambian si Playwright desplaza la página.
      const geometry = () =>
        frame.evaluate((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return { x: x + scrollX, y: y + scrollY, width, height };
        });
      const bounds = await geometry();
      await photo.hover();
      expect(await geometry()).toEqual(bounds);
      await expect(frame).not.toHaveCSS("box-shadow", "none");
      await expect(photo.locator(".enlarge")).toHaveCSS(
        "text-decoration-line",
        "underline",
      );
      await page.mouse.down();
      await expect(photo).toHaveCSS("transform", "none");
      await expect(photo).toHaveCSS("outline-width", "2px");
      expect(await geometry()).toEqual(bounds);
      await page.mouse.move(1, 1);
      await page.mouse.up();
      await photo.focus();
      const cases = await page.getByRole("list", { name: "Casos por área" }).getByRole("link").all();
      expect(cases).toHaveLength(6);
      for (const link of cases) {
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
      }
      await page.keyboard.press("Tab");
      const button = page.locator(".collection .btn").first();
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS("outline-width", "3px");
      await button.hover();
      const icon = button.locator("svg");
      if (reduced) await expect(icon).toHaveCSS("transform", "none");
      else await expect(icon).not.toHaveCSS("transform", "none");
      await page.mouse.down();
      await expect(button).toHaveCSS("outline-width", "2px");
      await expect(icon).toHaveCSS("transform", "none");
      await page.mouse.move(1, 1);
      await page.mouse.up();
      const source = page.locator(".source").first();
      await source.hover();
      await expect(source).toHaveCSS("text-decoration-line", "underline");
      if (reduced)
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(
          0,
        );
      await page.close();
    },
  );
}

test("Menú interrumpible y foco durante la salida", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator(".menu");
  const nav = page.locator("nav");
  await expect(nav).toHaveJSProperty("inert", true);
  await menu.click();
  await expect(nav).toHaveCSS("opacity", "1");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(nav).toHaveJSProperty("inert", true);
  await page.keyboard.press("Tab");
  await expect(page.locator(".hero a").first()).toBeFocused();
  for (let i = 0; i < 5; i++) await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toHaveCSS("opacity", "1");
  await menu.click();
  await expect(nav).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(nav).toHaveJSProperty("inert", false);
  await expect(nav).toBeVisible();
  await page.close();
});

test("Tema por pestaña cuando falla localStorage", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Bloqueado");
      },
    }),
  );
  await page.goto("/");
  await page.locator(".theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "oscuro");
  await page.close();
});

test("Menú y secciones sin JavaScript en móvil", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 640 },
  });
  await page.goto("/");
  await expect(page.locator("nav")).toHaveCSS("opacity", "1");
  await page.locator("nav a").first().click();
  await expect(page).toHaveURL(/#proyectos$/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.close();
});

test("Portada y caso con movimiento normal y enlace nativo", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".collection .btn").first().click();
  await expect(page.locator(".study h1")).toBeVisible();
  await page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
  });
  await page.locator(".back").click();
  await expect(page).toHaveURL(/#proyectos$/);
  await expect(page.locator("#proyectos h2")).toBeInViewport();
  await page.close();
});

test.describe("Alternativa táctil", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    colorScheme: "light",
  });
  test("Tema sin almacenamiento ni View Transitions", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "startViewTransition", {
        value: undefined,
      });
      for (const name of ["localStorage", "sessionStorage"]) {
        Object.defineProperty(window, name, {
          get() {
            throw new Error("Bloqueado");
          },
        });
      }
    });
    await page.goto("/");
    await expect(page.locator("nav")).toHaveJSProperty("inert", true);
    await page.evaluate(() => scrollTo({ top: 650, behavior: "instant" }));
    const theme = page.locator(".theme");
    for (const mode of ["oscuro", "claro"]) {
      const box = (await theme.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.locator("html")).toHaveAttribute("data-tema", mode);
      expect(await page.evaluate(() => scrollY)).toBe(650);
    }
  });
});
