import { expect, test } from "@playwright/test";
import { projects, casePath } from "../src/content";

test("Sensores automáticos sin controles y movimiento reducido", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "permissions", {
      value: { query: async () => ({ state: "granted" }) },
    });
  });
  await page.goto("/");
  const button = page.locator(".pendant button");
  await expect(button).toHaveCount(0);
  const figure = page.locator(".pendant");
  await expect
    .poll(() =>
      figure.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue("--tilt"),
      ),
    )
    .toBe("0");
  await page.evaluate(() => {
    for (const gamma of [0, 35])
      window.dispatchEvent(
        new DeviceOrientationEvent("deviceorientation", { beta: 20, gamma }),
      );
  });
  await expect(figure).toHaveCSS("--tilt", "1");
  const readAxis = (name: string) =>
    figure.evaluate(
      (el, key) => Number((el as HTMLElement).style.getPropertyValue(key)),
      name,
    );
  await expect.poll(() => readAxis("--swing")).toBeGreaterThan(0.5);
  await expect(figure.locator(".pixels i").first()).toBeAttached();
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientation", { beta: 29, gamma: 0 }),
    ),
  );
  await expect.poll(() => readAxis("--pitch")).toBeGreaterThan(0.45);
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientation", { beta: 11, gamma: 0 }),
    ),
  );
  await expect.poll(() => readAxis("--pitch")).toBeLessThan(-0.45);
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientation", { beta: 20, gamma: 0 }),
    ),
  );
  await expect.poll(() => readAxis("--pitch")).toBe(0);
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceMotionEvent("devicemotion", {
        acceleration: { x: 0, y: 0, z: -9 },
      }),
    ),
  );
  await expect
    .poll(() => readAxis("--pitch"), { intervals: [40, 50, 60] })
    .toBeGreaterThan(0.45);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(figure).toHaveCSS("--tilt", "0");
  await expect(figure.locator(".pixels")).toHaveCount(0);
  await expect.poll(() => readAxis("--pitch")).toBe(0);
  await page.close();
});

for (const grant of ["granted", "denied"]) {
  test("Permiso al primer toque · " + grant, async ({ browser }) => {
    const page = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    await page.addInitScript((result) => {
      Object.defineProperty(navigator, "permissions", { value: undefined });
      let requests = 0;
      Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
        value: async () => {
          document.documentElement.dataset.requests = String(++requests);
          return result;
        },
      });
    }, grant);
    await page.goto("/");
    const figure = page.locator(".pendant");
    await expect(figure.locator("button")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveAttribute("data-requests");
    await figure.tap();
    await expect(page.locator("html")).toHaveAttribute("data-requests", "1");
    await figure.tap();
    await expect(page.locator("html")).toHaveAttribute("data-requests", "1");
    await expect(figure).toHaveCSS("--tilt", grant === "granted" ? "0" : "");
    await page.close();
  });
}

test("Sobre mí y enlace real de WhatsApp", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Sobre mí" }).click();
  await expect(page.locator("#sobre-mi")).toBeFocused();
  await expect(page.locator("#sobre-mi")).toContainText("Beca Permanencia");
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    "https://wa.me/51931497525",
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 960 });
    for (const tema of ["claro", "oscuro"]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.tema = t),
        tema,
      );
      await page
        .locator("#sobre-mi img")
        .evaluate((el) => (el as HTMLImageElement).decode());
      await page.locator("#sobre-mi").screenshot({
        path: "evidencias/perfil/" + width + "-" + tema + ".png",
      });
    }
  }
});

test("Entradas en los cuatro casos y sus perspectivas", async ({ page }) => {
  for (const project of projects) {
    await page.goto(casePath(project));
    await expect(page.locator(".study h1")).toHaveCSS(
      "animation-name",
      "headline",
    );
    for (const [i, name] of [
      [1, "architecture-in"],
      [2, "contribution-in"],
      [0, "interface-in"],
    ] as const) {
      await page
        .locator(".perspectives button")
        .nth(i)
        .evaluate((b) => (b as HTMLButtonElement).click());
      await expect(page.locator(".study .stage")).toHaveCSS(
        "animation-name",
        name,
      );
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".study h1")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".study .stage")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("El arrastre diagonal combina los impactos y se estabiliza sin WebGL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  const figure = page.locator(".pendant");
  await figure.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  const box = (await figure.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height * 0.65;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 280, y - 260);
  for (const layer of ["behind", "ahead"])
    await expect(
      figure.locator(".pixels." + layer + " i").first(),
    ).toBeAttached();
  await expect
    .poll(() =>
      figure.evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
  expect(await figure.locator(".pixels i").count()).toBeLessThanOrEqual(120);
  await expect(figure).toHaveCSS("--pitch", "-1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    1440,
  );
  await page.mouse.up();
  await expect(figure).toHaveCSS("--pitch", "0", { timeout: 10000 });
});

for (const width of [1440, 390]) {
  test(`Luz del retrato a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#sobre-mi");
    await page.addStyleTag({
      content: "#sobre-mi picture::after { animation-play-state: paused !important; animation-delay: -825ms !important }",
    });
    const portrait = page.locator("#sobre-mi picture");
    await expect(portrait).toHaveClass("illuminated");
    const mask = () => portrait.evaluate(el => getComputedStyle(el, "::after").maskImage);
    expect(await mask()).toContain("marco-profundidad.webp");
    for (const theme of ["claro", "oscuro"]) {
      await page.evaluate(t => document.documentElement.dataset.tema = t, theme);
      await page.locator("#sobre-mi").screenshot({
        path: `evidencias/luz/${width}-${theme}.png`,
      });
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await mask()).toBe("none");
    await expect(portrait.locator("img")).toBeVisible();
  });
}

test("El barrido termina al navegar con teclado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("link", { name: "Sobre mí" }).press("Enter");
  await expect(page.locator("#sobre-mi")).toBeFocused();
  const picture = page.locator("#sobre-mi picture");
  await expect(picture).toHaveClass("illuminated");
  await picture.evaluate(async el => {
    await Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished));
  });
  expect(await picture.evaluate(el => getComputedStyle(el, "::after").opacity)).toBe("0");
});
