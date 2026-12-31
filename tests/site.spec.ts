import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects, casePath } from "../src/content";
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
      await expect(page.locator(".pendant img")).toBeVisible();
      await expect(page.locator(".hero .actions")).toBeInViewport({ ratio: 1 });
      if (mobile)
        expect(
          (await page.locator(".pendant").boundingBox())!.height,
        ).toBeLessThan(470);
      const cards = page.locator(".collection article");
      await expect(cards).toHaveCount(1);
      await expect(cards.locator(".blueprint")).toHaveCount(0);
      for (const [i, p] of projects.entries()) {
        await page.locator(".pages button").nth(i).click();
        await expect(cards.locator("h3")).toHaveText(p.name);
        await expect(cards).toContainText(p.highlight);
        await expect(cards.getByRole("link", { name: "Abrir caso " + p.name })).toHaveCount(1);
      }
      const shots = page.locator(".collection .art img:visible");
      await expect(shots).toHaveCount(1);
      for (const shot of await shots.all()) {
        await expect(shot).toHaveAttribute("loading", "lazy");
        await shot.scrollIntoViewIfNeeded();
        await shot.evaluate((img) => (img as HTMLImageElement).decode());
        if (width === 390) {
          expect(
            await shot.evaluate((img) => (img as HTMLImageElement).currentSrc),
          ).toContain(
            "/esculturas/" + projects.at(-1)!.slug + "-" + mode + ".webp",
          );
        }
      }
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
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
    await page.goto("/?inicio");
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
    if (mobile) await page.getByRole("button", { name: "Menú" }).tap();
    await page.getByRole("navigation").getByRole("link", { name: "Contacto", exact: true }).click();
    await expect(page).toHaveURL(/#contacto$/);
    expect(errors).toEqual([]);
    await page.close();
  });
}
test("Descarga real del CV desde portada y contacto", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    javaScriptEnabled: false,
  });
  try {
    await page.goto("/");
    const headingLink = page.locator(".hero").getByRole("link", { name: "Descargar CV (PDF)", exact: true });
    const contactLink = page.locator("#contacto").getByRole("link", { name: "Descargar CV (PDF)", exact: true });
    await expect(headingLink).toBeVisible();
    await expect(contactLink).toHaveAttribute("href", "/CV_Marco_Castilla_2027.pdf");
    const downloaded = page.waitForEvent("download");
    await headingLink.tap();
    const file = await downloaded;
    expect(file.suggestedFilename()).toBe("CV_Marco_Castilla_2027.pdf");
    expect(await file.failure()).toBeNull();
  } finally {
    await page.close();
  }
});

test("contenido sin JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".collection article")).toHaveCount(
    projects.length,
  );
  await expect(page.locator(".pendant img")).toBeVisible();
  for (const p of projects) {
    await page.goto("/");
    await page.getByRole("radio", {
      name: p.selectorName ?? p.name,
    }).check();
    await expect(page.locator(".collection article:visible h3")).toHaveText(
      p.name,
    );
    await page.getByRole("link", { name: "Abrir caso " + p.name }).click();
    await expect(page).toHaveURL(new RegExp(casePath(p) + "$"));
    await expect(page.locator(".pipeline li")).toHaveCount(
      p.slug === "live-whisper" ? 4 : 0,
    );
    await expect(page.locator("h1")).toHaveText(p.name);
    await expect(
      page.locator(
        ".study > h1 + .lead + .case-summary + .sculpture.detail + .art-info",
      ),
    ).toBeVisible();
    await expect(
      page
        .getByRole("list", { name: "Tecnologías y herramientas" })
        .locator("li"),
    ).toHaveText(p.stack.split(" · "));
    await expect(page.locator(".study")).toContainText(p.role);
    await page.getByRole("radio").last().check();
    await expect(page.locator(".explanation:visible")).toContainText(
      p.diagram.flat().at(-1)!.work,
    );
    await expect(page.locator(".contribution")).toHaveCount(
      p.contributions.length,
    );
  }
  await page.close();
});

for (const project of projects) {
  test("Caso y captura · " + project.name, async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/");
    await page.locator(".pages button").nth(projects.indexOf(project)).click();
    const link = page.getByRole("link", {
      name: "Abrir caso " + project.name,
      exact: true,
    });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(casePath(project));
    await page.reload();
    await expect(page.locator("h1")).toHaveText(project.name);
    await expect(page.locator(".study .source")).toHaveAttribute(
      "href",
      project.repo,
    );
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.locator(".back")).toBeFocused();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      if (width === 390 || width === 1440) await page.locator(".theme").click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-tema",
        width === 390 || width === 768 ? "oscuro" : "claro",
      );
      await page
        .getByRole("button", { name: "Arquitectura", exact: true })
        .click();
      const map = page.getByRole("radiogroup");
      const nodes = map.getByRole("radio");
      await nodes.first().check();
      await nodes.first().focus();
      const panel = map.locator(".explanation:visible");
      for (const [index, node] of project.diagram.flat().entries()) {
        if (index) await page.keyboard.press("ArrowDown");
        await expect(nodes.nth(index)).toBeChecked();
        await expect(panel).toContainText(node.connection);
        await expect(panel).not.toContainText(node.work);
        await expect(panel).toHaveCSS("animation-name", "none");
      }
      await page
        .getByRole("button", { name: "Mi contribución", exact: true })
        .click();
      for (const [i, node] of project.diagram.flat().entries()) {
        await nodes.nth(i).check();
        await expect(panel).toContainText(node.work);
        await expect(panel).not.toContainText(node.connection);
        await expect(
          panel.getByRole("link", { name: node.proof }),
        ).toHaveAttribute("href", /^https:\/\/github.com\//);
      }
      await page
        .getByRole("button", {
          name: "Interfaz",
          exact: true,
        })
        .click();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (width === 390 || width === 1440) {
        await page
          .locator(".photo img")
          .evaluate((img) => (img as HTMLImageElement).decode());
        await page.screenshot({
          path: "evidencias/casos/" + project.slug + "-" + width + ".png",
          fullPage: true,
        });
      }
      if (width === 320 || width === 768) {
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
      }
    }
    const image = page.getByAltText(project.image.alt);
    await image.evaluate((img) => (img as HTMLImageElement).decode());
    const readingUrl = page.url();
    await page.locator(".photo").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(readingUrl);
    const viewer = page.getByRole("dialog", {
      name: "Captura de " + project.name,
    });
    await expect(viewer).toBeVisible();
    await expect(
      viewer.getByRole("button", { name: "Cerrar captura" }),
    ).toBeFocused();
    await viewer
      .locator("img")
      .evaluate((img) => (img as HTMLImageElement).decode());
    await expect(viewer.locator("img")).toHaveJSProperty(
      "naturalWidth",
      project.image.width,
    );
    await expect(viewer.locator("img")).toHaveJSProperty(
      "naturalHeight",
      project.image.height,
    );
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(page.locator(".photo")).toBeFocused();
    await page.locator(".back").click();
    await expect(page).toHaveURL("/#proyectos");
    expect(errors).toEqual([]);
    await context.close();
  });
}

test("Ampliar en portada, leer a tamaño real y recuperar la posición", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/?esculturas=0");
  for (const [i, p] of projects.entries()) {
    await page.locator(".pages button").nth(i).tap();
    const link = page.locator(".photo");
    await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const before = await page.evaluate(() => scrollY);
    await link.locator("img").tap();
    const viewer = page.getByRole("dialog", {
      name: "Captura de " + p.name,
    });
    await expect(viewer).toBeVisible();
    await expect(page).toHaveURL("/?esculturas=0");
    const img = viewer.locator("img");
    await img.evaluate((el) => (el as HTMLImageElement).decode());
    expect((await img.boundingBox())!.width).toBeLessThanOrEqual(390);
    await viewer.getByText("Ver al 100 %").tap();
    await expect(img).toHaveCSS("width", p.image.width + "px");
    const area = viewer.locator(".viewer-body");
    expect(await area.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    );
    if (i === 0) {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    }
    await viewer.getByText("Ajustar").tap();
    if (i % 2 === 0)
      await viewer.getByRole("button", { name: "Cerrar captura" }).tap();
    else await page.touchscreen.tap(2, 2);
    await expect(viewer).toBeHidden();
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(before);
  }
  expect(errors).toEqual([]);
  await context.close();
});

test("Diagrama táctil con movimiento y altura estable", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });
  await page.goto(casePath(projects[2]) + "#arquitectura");
  await page.evaluate(() => document.fonts.ready);
  const map = page.getByRole("radiogroup");
  const height = await map.evaluate((el) => el.clientHeight);
  await map.locator("label").nth(1).tap();
  await expect(map.getByRole("radio").nth(1)).toBeChecked();
  const panel = map.locator(".explanation:visible");
  await expect(panel).toHaveCSS("animation-name", "reveal-node");
  expect(await map.evaluate((el) => el.clientHeight)).toBe(height);
  await page.close();
});
