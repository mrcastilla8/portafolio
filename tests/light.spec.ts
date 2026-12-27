import { test, expect } from "@playwright/test";
test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] } });
test.describe("Luz del retrato", () => {
  for (const width of [1440, 390]) {
    for (const theme of ["claro", "oscuro"]) {
      test(`${width}px ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 960 });
        await page.goto("/#sobre-mi");
        await page.evaluate(t => document.documentElement.dataset.tema = t, theme);
        const canvas = page.locator(".profile-photo canvas");
        await expect(canvas).toHaveAttribute("data-moving", "true");
        await expect(canvas).toHaveCSS("opacity", "1");
        await page.waitForTimeout(940);
        await page.locator("#sobre-mi").screenshot({
          path: `evidencias/luz/${width}-${theme}.png`,
        });
        await expect(canvas).toHaveAttribute("data-moving", "false");
        await expect(canvas).toHaveCSS("opacity", "0");
        await expect(page.locator("canvas")).toHaveCount(1);
      });
    }
  }
});

test("Retrato con teclado y movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Sobre mí" }).press("Enter");
  await expect(page.locator("#sobre-mi")).toBeFocused();
  await expect(page.locator("#sobre-mi img")).toBeVisible();
  await expect(page.locator("#sobre-mi canvas")).toHaveCount(0);
});

test("El reflejo sigue al mouse, se estabiliza y se apaga al salir", async ({ page }) => {
  await page.goto("/#sobre-mi");
  const photo = page.locator(".profile-photo");
  const canvas = photo.locator("canvas");
  await expect(photo).toHaveAttribute("data-lit", "true");
  await expect(canvas).toHaveCSS("opacity", "0");
  const box = (await photo.boundingBox())!;
  async function illuminate(x: number) {
    await photo.hover({ position: { x: box.width * x, y: box.height * 0.42 } });
    await expect(canvas).toHaveAttribute("data-hover", "true");
    await expect(canvas).toHaveCSS("opacity", "1");
    await expect(canvas).toHaveAttribute("data-moving", "false");
    const frame = await photo.screenshot({ path: "evidencias/luz/sol-" + x + ".png" });
    await expect(canvas).toHaveAttribute("data-hover", "true");
    return frame;
  }
  const left = await illuminate(0.32);
  const right = await illuminate(0.68);
  expect(left.equals(right)).toBe(false);
  await page.mouse.move(1, 1);
  await expect(canvas).toHaveCSS("opacity", "0");
  await expect(canvas).toHaveAttribute("data-moving", "false");
  await illuminate(0.5);
});

test("La recarga conserva la sombra inicial mientras llegan las texturas", async ({ page }) => {
  await page.goto("/#sobre-mi");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/marco-micro.webp", async route => {
    await gate;
    await route.continue();
  });
  const pending = page.waitForRequest("**/marco-micro.webp");
  await page.reload({ waitUntil: "domcontentloaded" });
  await pending;
  const image = page.locator(".profile-photo img");
  try {
    await image.evaluate(el => (el as HTMLImageElement).decode());
    await expect(image).toHaveCSS("filter", "brightness(0.62)");
    await image.screenshot({ path: "evidencias/luz/recarga.png" });
  } finally {
    release();
  }
  await expect(page.locator(".profile-photo")).toHaveAttribute("data-lit", "true");
  await expect(image).toHaveCSS("filter", "none");
});
