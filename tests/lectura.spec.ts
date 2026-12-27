import { test, expect, type Page } from "@playwright/test";
import { key } from "../src/reading";
import { projects, casePath } from "../src/content";

const read = (page: Page) =>
  page.evaluate(
    (k) => JSON.parse(sessionStorage.getItem(k) ?? "[]") as string[],
    key,
  );
test("Progreso por sesión, anclas y recorrido sin duplicados", async ({
  page,
  browser,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const bar = page.getByRole("progressbar", { name: "Contenido explorado" });
  await expect(bar).toHaveCount(1);
  await expect.poll(() => read(page)).toContain("inicio");
  await page.locator('nav a[href="#contacto"]').click();
  await expect.poll(() => read(page)).toContain("contacto");
  const first = await read(page);
  expect(
    first.some(
      (id) =>
        id.startsWith("criterio-") ||
        id.startsWith("perfil-") ||
        id === "seleccion",
    ),
  ).toBe(false);
  await page.goto("/#enfoque");
  await expect(page.locator("#enfoque h2")).toBeInViewport();
  await expect.poll(() => read(page)).toContain("criterio-live-whisper");
  await page.goto(casePath(projects[2]) + "#demostracion");
  await expect.poll(() => read(page)).toContain("sgpi-paso-0");
  const now = await read(page);
  expect(now).toContain("inicio");
  expect(new Set(now).size).toBe(now.length);
  await page.reload();
  await expect.poll(() => read(page)).toContain("sgpi-paso-0");
  await page.locator(".back").click();
  await expect(page.locator(".pages button").nth(2)).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(page.locator(".resume")).toBeVisible();
  await expect.poll(() => read(page)).toContain("resumen-sgpi");
  await page.locator(".pages button").last().click();
  await expect.poll(() => read(page)).toContain("resumen-productos-ofertas");
  expect(await read(page)).not.toContain("productos-ofertas-paso-0");
  const fresh = await browser.newPage();
  try {
    await fresh.goto("/");
    expect(await read(fresh)).not.toContain("contacto");
  } finally {
    await fresh.close();
  }
});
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
test("La memoria mantiene el avance cuando se deniega el almacenamiento", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("denegado");
      },
    }),
  );
  await page.goto(casePath(projects[0]));
  await expect
    .poll(async () =>
      Number(await page.getByRole("progressbar").getAttribute("aria-valuenow")),
    )
    .toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".narrative")).toHaveAttribute(
    "data-guided",
    "false",
  );
  await expect(page.locator(".sequence>li")).toHaveCount(4);
});

test("La posición sigue el scroll aunque se repita la lectura", async ({
  page,
}) => {
  for (const [width, height, path] of [
    [1480, 730, "/"],
    [390, 844, casePath(projects[2])],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const track = page.locator(".read-track");
    await expect(track).toHaveAttribute("role", "progressbar");
    for (const position of [0, 0.5, 1, 0.25, 1, 0]) {
      await page.evaluate(
        (t) =>
          scrollTo({
            top: (document.documentElement.scrollHeight - innerHeight) * t,
            behavior: "instant",
          }),
        position,
      );
      await expect
        .poll(() =>
          track.evaluate((el) => {
            const point = el.querySelector("i")!.getBoundingClientRect();
            const bounds = el.getBoundingClientRect();
            return (point.left - bounds.left) / (bounds.width - point.width);
          }),
        )
        .toBeCloseTo(position, 2);
    }
  }
});
