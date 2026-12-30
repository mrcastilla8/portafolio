import { test, expect, chromium, type Page } from "@playwright/test";
import { projects, casePath } from "../src/content";

async function drag(page: Page, fraction: number) {
  const box = (await page.locator(".capture").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width * (0.5 - fraction),
    box.y + box.height / 2,
    { steps: 6 },
  );
  await page.mouse.up();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
}

test("Carrusel 2D circular, teclado, sesión y arrastre", async ({ page }) => {
  await page.goto("/?esculturas=0");
  const next = page.getByRole("button", { name: "Proyecto siguiente" });
  await next.click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await next.press("Home");
  await next.press("ArrowLeft");
  await expect(page.locator(".meter")).toHaveText("06/06");
  await expect(page.locator(".pages")).not.toHaveText(/\d/);
  await expect(page.locator(".progress")).toHaveCSS("clip-path", "inset(50%)");
  await next.press("ArrowRight");
  await drag(page, 0.07);
  await expect(page.locator(".meter")).toHaveText("01/06");
  await drag(page, 0.28);
  await expect(page.locator(".meter")).toHaveText("02/06");
  await next.click();
  await next.click();
  await next.click();
  await expect(page.locator(".progress")).toContainText("¡Exploraste");
  await page.reload();
  await expect(page.locator(".progress")).toContainText("6 de 6 explorados");
  await next.press("End");
  await next.press("ArrowLeft");
  await next.press("ArrowLeft");
  await page.getByRole("button", { name: "Proyecto anterior" }).click();
  await expect(page.locator(".source")).toHaveAttribute(
    "href",
    projects[2].repo,
  );
  await expect(page.locator(".collection .btn")).toHaveAttribute(
    "href",
    casePath(projects[2]),
  );
  await page.addInitScript(() =>
    window.addEventListener("pagereveal", () => {
      const frame = Array.from(document.querySelectorAll(".capture")).find(
        (e) => e.getClientRects().length,
      );
      if (frame)
        document.documentElement.dataset.shot =
          getComputedStyle(frame).viewTransitionName;
    }),
  );
  await page.locator(".collection .btn").click();
  await expect(page.locator("html")).toHaveAttribute("data-shot", "foto-sgpi");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("data-shot", "foto-sgpi");
  await expect(page.locator(".editorial h3")).toHaveText(projects[2].name);
});
test("Deslizamiento táctil y ampliación al 200 %", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  await page.goto("/?esculturas=0");
  await page
    .locator(".capture")
    .evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
  const cdp = await page.context().newCDPSession(page);
  for (const [i, x] of [300, 270, 220, 120, 60, 0].entries()) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : x ? "touchMove" : "touchEnd",
      touchPoints: x ? [{ x, y: 420 }] : [],
    });
  }
  await expect(page.locator(".meter")).toHaveText("02/06");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.addStyleTag({ content: "html{zoom:2}" });
  await expect(page.locator(".collection .btn")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.context().close();
});

test("WebGL2, interrupción, reposo y pérdida de contexto", async ({
  baseURL,
}) => {
  test.setTimeout(60000);
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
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
    await page.goto("/?esculturas=0");
    const portrait = page.locator(".pendant canvas");
    await expect(portrait).toBeVisible({ timeout: 15000 });
    const original = await portrait.evaluateHandle((el) => el);
    const box = (await portrait.boundingBox())!;
    const center = box.x + box.width / 2;
    const y = box.y + box.height * 0.75;
    await page.mouse.move(center, y);
    await page.mouse.down();
    await page.mouse.move(center - 200, y, { steps: 6 });
    await expect(page.locator(".pendant")).toHaveAttribute(
      "data-dragging",
      "true",
    );
    await expect
      .poll(() =>
        portrait.evaluate((el) =>
          parseFloat(getComputedStyle(el).getPropertyValue("--angle")),
        ),
      )
      .toBeGreaterThan(0.18);
    await page.mouse.move(center + 460, y, { steps: 4 });
    const figure = page.locator(".pendant");
    await expect(figure).toHaveCSS("--swing", "-1");
    // El hombro derecho debe seguir visible al cruzar el ancho editorial.
    expect(
      await portrait.evaluate((el) => {
        const hero = el.closest(".hero")!.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const x = hero.right + 10;
        const y = rect.bottom - 145;
        return (
          rect.right <= document.documentElement.clientWidth &&
          document.elementFromPoint(x, y) === el
        );
      }),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.mouse.move(center - 200, y, { steps: 4 });
    // El resorte puede seguir cruzando la pantalla tras el último evento del mouse.
    await expect(figure).toHaveCSS("--swing", "1");
    const trajectory = await figure.evaluateHandle((el) => {
      const path = { minimum: Infinity };
      function record() {
        const angle = parseFloat(
          getComputedStyle(el).getPropertyValue("--angle"),
        );
        path.minimum = Math.min(path.minimum, angle);
        if (angle === 0) el.removeEventListener("pendant-tilt", record);
      }
      el.addEventListener("pendant-tilt", record);
      return path;
    });
    await page.mouse.up();
    await expect(figure).not.toHaveAttribute("data-dragging", "true");
    await expect
      .poll(() => trajectory.evaluate((path) => path.minimum))
      .toBeLessThan(-0.02);
    await expect(figure).toHaveCSS("--swing", "0");
    await expect(portrait).toHaveAttribute("data-moving", "false", {
      timeout: 15000,
    });
    await page.locator(".pendant").hover({ position: { x: 240, y: 270 } });
    await expect(portrait).toHaveAttribute("data-moving", "true");
    await page
      .locator(".collection")
      .evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    const canvas = page.locator("canvas");
    await expect(canvas).toHaveAttribute("data-ready", "true", {
      timeout: 15000,
    });
    await expect(page.locator(".capture canvas")).toBeVisible();
    expect(await canvas.evaluate((el, first) => el === first, original)).toBe(
      true,
    );
    await drag(page, 0.09);
    await drag(page, 0.36);
    await expect(page.locator(".meter")).toHaveText("02/06");
    await page.locator(".deck-tools button").first().focus();
    for (const key of [
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "ArrowRight",
      "ArrowLeft",
    ])
      await page.keyboard.press(key);
    await expect(page.locator(".editorial h3")).toHaveText(projects[2].name);
    await expect(canvas).toHaveAttribute("data-moving", "false", {
      timeout: 10000,
    });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator(".capture canvas")).toHaveCount(0);
    await expect(page.locator(".pendant canvas")).toBeVisible();
    await page.locator(".collection").scrollIntoViewIfNeeded();
    await expect(page.locator(".capture canvas")).toBeVisible();
    await canvas.evaluate((el) =>
      (el as HTMLCanvasElement)
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext(),
    );
    await expect(canvas).toHaveCount(0);
    await expect(page.locator(".capture img")).toHaveCSS("opacity", "1");
    await page.locator(".photo").click();
    await expect(page.getByRole("dialog")).toContainText(projects[2].name);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});
