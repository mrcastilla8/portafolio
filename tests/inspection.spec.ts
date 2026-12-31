import { test, expect, chromium } from "@playwright/test";
import { projects, casePath } from "../src/content";

test("La ficha acompaña al escenario sin solaparse en cinco anchos", async ({
  page,
}) => {
  await page.goto("/?esculturas=0");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(async () => {
      const { frame, editor } = await page.evaluate(() => ({
        frame: document
          .querySelector(".capture")!
          .getBoundingClientRect()
          .toJSON(),
        editor: document
          .querySelector(".editorial")!
          .getBoundingClientRect()
          .toJSON(),
      }));

      if (width < 961) {
        expect(editor.y).toBeGreaterThanOrEqual(frame.y + frame.height);
        expect(frame.width).toBeGreaterThan(width * 0.8);
      } else {
        expect(editor.x).toBeGreaterThanOrEqual(frame.x + frame.width);
        expect(editor.y).toBeLessThan(frame.y + frame.height);
        expect(frame.width).toBeGreaterThan(width * 0.4);
        expect(frame.height).toBeGreaterThanOrEqual(500);
        expect(frame.height).toBeLessThanOrEqual(620);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }).toPass({ timeout: 3000 });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  // El cambio de medio recalcula la altura de las escenas fijadas.
  // Medir ambos bordes en el mismo ciclo de diseño.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const frame = document
          .querySelector(".capture")!
          .getBoundingClientRect();
        const editor = document
          .querySelector(".editorial")!
          .getBoundingClientRect();
        return editor.top - frame.bottom;
      }),
    )
    .toBeGreaterThanOrEqual(0);
});

test("La escultura de escritorio respeta el espacio de la ficha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/#proyectos");
  const sculpture = page.locator(".slides article:visible .sculpture.preview .art");
  const links = page.locator(".slides article:visible .editorial");
  await expect(sculpture).toBeVisible();
  await expect(links).toBeVisible();
  await expect.poll(async () => {
    const [art, index] = await Promise.all([sculpture.boundingBox(), links.boundingBox()]);
    return art && index ? index.x - (art.x + art.width) : -1;
  }).toBeGreaterThanOrEqual(0);
});

test("Una escena persistente en la portada y en cada explorador", async ({
  baseURL,
}) => {
  test.setTimeout(30000 * (projects.length + 1));
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 1440, height: 960 },
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    for (const project of [null, ...projects]) {
      await page.goto(project ? casePath(project) : "/?esculturas=0");
      await page
        .locator(".stage")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      const canvas = page.locator("canvas");
      await expect(canvas).toHaveAttribute("data-ready", "true", {
        timeout: 15000,
      });
      const context = await canvas.evaluateHandle((el) =>
        (el as HTMLCanvasElement).getContext("webgl2")!,
      );
      const photo = page.locator(".photo");
      await photo.press("Enter");
      await expect(page.getByText("Cerrar inspección")).toBeFocused();
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await page.getByLabel("Acercar", { exact: true }).click();
      await expect(page.locator(".inspect-controls output")).toHaveText(
        "130 %",
      );
      await expect(
        page.getByRole("button", { name: /^(Girar|Inclinar)/ }),
      ).toHaveCount(0);
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowUp");
      await page.getByText("Restablecer vista").click();
      await expect(page.locator(".inspect-controls output")).toHaveText(
        "100 %",
      );
      await page
        .getByRole("button", {
          name: "Ver captura original",
        })
        .click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator(".inspect-controls")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(photo).toBeFocused();
      if (project) {
        await page.locator(".spots button").first().click();
        await expect(page.locator(".spots button").first()).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        await page.locator(".perspectives button").nth(1).click();
        await expect(page.locator(".inspect-controls")).toHaveCount(0);
        await page.getByRole("radio").first().press("ArrowDown");
        await page.locator(".perspectives button").last().click();
        await expect(page.locator(".explanation:visible")).toContainText(
          project.diagram.flat()[1].work,
        );
        await expect(page.locator(".explanation:visible")).not.toContainText(
          project.diagram.flat()[1].connection,
        );
        await expect(page.locator(".contribution:visible")).toHaveCount(0);
        await page.locator(".evidence-detail summary").click();
        await expect(page.locator(".contribution:visible")).toHaveCount(
          project.contributions.length,
        );
        await expect(page.locator(".explanation:visible a")).toHaveAttribute(
          "href",
          /^https:\/\/github.com\//,
        );
        await expect(canvas).toBeVisible();
        await page.locator(".perspectives button").first().click();
      }
      await expect(canvas).toHaveCount(1);
      expect(
        await canvas.evaluate(
          (el, gl) =>
            gl === (el as HTMLCanvasElement).getContext("webgl2") &&
            !gl.isContextLost(),
          context,
        ),
      ).toBe(true);
      await expect(page.locator(".stage-actions button")).toHaveCount(0);
      await photo.press("Enter");
      await page.locator(".switch3d").click();
      await expect(canvas).toBeHidden();
      await page.locator(".switch3d").click();
      await expect(canvas).toBeVisible();
      if (!project) {
        await page.evaluate(() => {
          Object.defineProperty(document, "hidden", {
            configurable: true,
            value: true,
          });
          document.dispatchEvent(new Event("visibilitychange"));
        });
        await expect(canvas).toBeHidden();
        await page.evaluate(() => {
          Reflect.deleteProperty(document, "hidden");
          document.dispatchEvent(new Event("visibilitychange"));
        });
        await expect(canvas).toBeVisible();
        await photo.press("Enter");
        await expect(page.locator(".inspect-controls")).toBeVisible();
        await context.evaluate((gl) =>
          gl.getExtension("WEBGL_lose_context")!.loseContext(),
        );
        await expect(page.locator(".inspect-controls")).toHaveCount(0);
        await expect(page.locator(".capture img")).toHaveCSS("opacity", "1");
        await expect(photo).toBeFocused();
      }
      await context.dispose();
    }
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});
