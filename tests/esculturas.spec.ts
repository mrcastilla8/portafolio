import { expect, test } from "@playwright/test";

test("las esculturas son la vista inicial y se puede elegir la clásica por sesión", async ({
  page,
}) => {
  const root = page.locator("html");
  await page.goto("/");
  await expect(root).toHaveAttribute("data-esculturas", "true");
  await expect(page.locator(".preview .art")).toBeVisible();
  await page.goto("/?esculturas=0");
  await page.goto("/proyectos/live-whisper/");
  await expect(root).not.toHaveAttribute("data-esculturas", "true");
  await expect(page.locator(".detail .art")).toBeHidden();
  await page.goto("/?esculturas=1");
  await page.goto("/proyectos/live-whisper/");
  await expect(page.locator(".detail .art")).toBeVisible();
});
test("sin almacenamiento se respeta la URL y se usa 3D por defecto", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("bloqueado");
      },
    }),
  );
  await page.goto("/?esculturas=0");
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-esculturas",
    "true",
  );
  await page.goto("/");
  await expect(page.locator(".preview .art")).toBeVisible();
});

import { chromium } from "@playwright/test";
import { projects, casePath } from "../src/content";

test("las seis obras conservan el panel sin movimiento ni WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const project of projects) {
    await page.goto(casePath(project));
    const art = page.locator(".art");
    await art.scrollIntoViewIfNeeded();
    await expect(art.locator("img:visible")).toHaveCount(1);
    await expect
      .poll(() =>
        art
          .locator("img:visible")
          .evaluate((e) => (e as HTMLImageElement).naturalWidth),
      )
      .toBe(960);
    await expect(art.locator("canvas")).toHaveCount(0);
    for (const control of await page.locator(".art-info button").all()) {
      await control.focus();
      await control.press("Enter");
      await expect(control).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".art-info a").first()).toHaveAttribute(
        "href",
        /^https:/,
      );
    }
    await page.locator('.art-info a[href="#arquitectura"]').click();
    await expect(page.locator("#vista-arquitectura")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const icons = page.locator(".model-slot img:visible");
    await expect(icons).toHaveCount(project.diagram.flat().length);
    await expect
      .poll(() =>
        icons.evaluateAll((nodes) =>
          nodes.every((el) => (el as HTMLImageElement).naturalWidth === 116),
        ),
      )
      .toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
});
test.describe("Esculturas con WebGL", () => {
  let browser: Awaited<ReturnType<typeof chromium.launch>>;

  test.beforeAll(async () => {
    browser = await chromium.launch({
      channel: process.env.CI ? "chromium" : "chrome",
      args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    });
  });

  test.afterAll(async () => {
    await browser?.close();
  });

  test("Pausa en portada y continuidad al abrir el caso", async ({ baseURL }) => {
    test.setTimeout(60000);
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    try {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const art = page.locator(".art");
      const canvas = art.locator("canvas[data-ready]");
      await page.goto("/#proyectos");
      await expect(canvas).toBeVisible({ timeout: 15000 });
      await page.locator(".art-tools button").first().click();
      await expect(art).toHaveAttribute("data-paused", "true");
      await page.locator(".sculpture.preview a").click();
      await expect(page).toHaveURL(/live-whisper/);
      await expect(canvas).toHaveAttribute("data-entry", "reposo", {
        timeout: 15000,
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  });

  for (const p of projects) {
    test(p.name + " · materiales, teclado y arquitectura", async ({ baseURL }) => {
      test.setTimeout(60000);
      const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
      try {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        const art = page.locator(".art");
        const canvas = art.locator("canvas[data-ready]");
        await page.goto(casePath(p));
        await art.evaluate((el) =>
          el.scrollIntoView({ block: "start", behavior: "instant" }),
        );
        await expect(canvas).toBeVisible({ timeout: 15000 });
        await expect(canvas).toHaveAttribute("data-finish", "studio", {
          timeout: 12000,
        });
        await expect(page.locator("canvas")).toHaveCount(1);
        await page.locator(".art-info button").last().click();
        await expect(page.locator(".art-info a").first()).toBeVisible();
        await expect(page.getByRole("button", { name: /^Girar/ })).toHaveCount(0);
        const reset = page.locator(".art-tools").getByText("Restablecer");
        await reset.press("ArrowLeft");
        await expect(art).toHaveAttribute("data-angle", "-0.35");
        await reset.press("ArrowRight");
        await reset.press("ArrowRight");
        await expect(art).toHaveAttribute("data-angle", "0.35");
        await reset.click();
        await expect(art).toHaveAttribute("data-angle", "0");
        await expect(art).toHaveAttribute("data-choice", "-1");
        await page.locator('.art-info a[href="#arquitectura"]').click();
        const diagram = page.locator(".stage-slot canvas[data-diagram]");
        await expect(diagram).toBeVisible({ timeout: 15000 });
        await expect(page.locator(".model-slot img").first()).toBeHidden();
        await page.locator(".perspectives button").last().click();
        await expect(diagram).toBeVisible();
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    });
  }

  test("Conserva la escultura al fallar una textura", async ({ baseURL }) => {
    test.setTimeout(60000);
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    try {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const art = page.locator(".art");
      const canvas = art.locator("canvas[data-ready]");
      await page.route("**/algodon-normal.ktx2", (route) => route.abort());
      await page.goto("/proyectos/hm-fashion/");
      await art.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await expect(canvas).toHaveAttribute("data-finish", "base", {
        timeout: 15000,
      });
      await page.locator(".art-info button").last().click();
      await expect(page.locator(".art-info a").first()).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  });
});

test("tacto directo, giro y pérdida del contexto en móvil", async ({
  baseURL,
}) => {
  test.setTimeout(50000);
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    await page.goto("/proyectos/live-whisper/");
    const art = page.locator(".art");
    await art.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const canvas = art.locator("canvas[data-ready]");
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await expect(canvas).toHaveAttribute("data-hybrid", "still", {
      timeout: 22000,
    });
    await expect(art.locator(".cycles-plate")).toHaveCSS("opacity", "1");
    const b = (await art.boundingBox())!;
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    await page.touchscreen.tap(x, y);
    await expect(canvas).toHaveAttribute("data-hybrid", "live");
    await expect(art).toHaveAttribute("data-choice", "1");
    const cdp = await page.context().newCDPSession(page);
    for (const [type, dx] of [
      ["touchStart", 0],
      ["touchMove", 55],
      ["touchEnd", 55],
    ] as const)
      await cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + dx, y }],
      });
    await expect(art).not.toHaveAttribute("data-angle", "0");
    await canvas.evaluate((el) =>
      (el as HTMLCanvasElement)
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext(),
    );
    await expect(canvas).toHaveCount(0);
    await expect(art.locator("img:visible")).toHaveCount(1);
    await expect(page.locator(".art-info a").first()).toBeVisible();
  } finally {
    await browser.close();
  }
});

test("si falla el GLB se conserva el render y el acceso al caso", async ({
  baseURL,
}) => {
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ baseURL });
    const assets: string[] = [];
    await page.route("**/*.glb", (route) => {
      assets.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 503, body: "" });
    });
    await page.goto("/proyectos/sgpi/");
    const art = page.locator(".art");
    await art.evaluate((el) =>
      el.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    await expect
      .poll(() => assets, { timeout: 15000 })
      .toContain("/esculturas/sgpi.glb");
    await expect(art.locator("canvas")).toHaveCount(0);
    await expect(art.locator("img:visible")).toHaveJSProperty("complete", true);
    await page.locator(".art-info button").last().click();
    await expect(page.locator(".art-info a").first()).toBeVisible();
    expect(new Set(assets)).toEqual(new Set(["/esculturas/sgpi.glb"]));
  } finally {
    await browser.close();
  }
});

test("el cambio de proyecto comienza a moverse antes de recibir la iluminación", async ({
  baseURL,
}) => {
  test.setTimeout(60000);
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  let releaseModel!: () => void, releaseLight!: () => void;
  const model = new Promise<void>((resolve) => {
    releaseModel = resolve;
  });
  const light = new Promise<void>((resolve) => {
    releaseLight = resolve;
  });
  try {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: 1440, height: 900 },
      colorScheme: "dark",
    });
    let downloads = 0;
    await page.route("**/marketing-crm.glb", async (route) => {
      downloads++;
      await model;
      await route.continue();
    });
    const pending = page.waitForRequest("**/marketing-crm.glb");
    await page.goto("/#proyectos");
    const canvas = page.locator(".preview canvas[data-ready]");
    await expect(canvas).toHaveAttribute("data-finish", "studio", {
      timeout: 20000,
    });
    await pending;
    expect(
      await page.evaluate(() =>
        sessionStorage.getItem("entrada:marketing-crm"),
      ),
    ).toBeNull();
    await expect(page.locator("canvas")).toHaveCount(1);
    await page.route("**/estudio.hdr", async (route) => {
      await light;
      await route.continue();
    });

    await page
      .getByRole("button", { name: "Proyecto siguiente", exact: true })
      .click();
    await expect(canvas).toHaveCount(0);
    const image = page.locator('.preview img[data-theme="oscuro"]');
    await expect(image).toHaveCSS("animation-name", "llegada-obra");
    await expect(image).toHaveCSS("opacity", "1");
    const paper = page.waitForResponse("**/papel-normal.ktx2");
    releaseModel();
    await expect(canvas).toHaveAttribute("data-entry", "entrada", {
      timeout: 15000,
    });
    await expect(canvas).toHaveAttribute("data-finish", "base");
    await expect(image).toHaveCSS("opacity", "0");
    expect(downloads).toBe(1);
    releaseLight();
    await expect(canvas).toHaveAttribute("data-finish", "studio", {
      timeout: 15000,
    });
    await paper;
    expect(
      await page.evaluate(() => sessionStorage.getItem("entrada:sgpi")),
    ).toBeNull();
    await page
      .getByRole("button", { name: "Proyecto siguiente", exact: true })
      .click();
    await expect(page.locator(".preview a")).toHaveAttribute("href", /sgpi/);
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem("entrada:sgpi")), {
        timeout: 15000,
      })
      .toBe("1");
    await expect(canvas).toHaveAttribute("data-finish", "studio", {
      timeout: 15000,
    });
    await expect(page.locator("canvas")).toHaveCount(1);
  } finally {
    releaseModel();
    releaseLight();
    await browser.close();
  }
});
