import { expect, test, type Locator, type Page } from "@playwright/test";

function center(locator: Locator) {
  return locator.evaluate((node) =>
    node.scrollIntoView({ behavior: "instant", block: "center" }),
  );
}

async function openGuide(page: Page) {
  await page.goto("/proyectos/live-whisper/#demostracion");
  await expect(page.locator(".pipeline button")).toHaveCount(4);
  await page.evaluate(async () => {
    await document.fonts.ready;
    // La portada de un caso reajusta el ancla tras hidratar y cargar las fuentes.
    for (let frame = 0; frame < 3; frame++) {
      await new Promise(requestAnimationFrame);
    }
  });
}

test("Portada, Enfoque y Live Whisper responden al desplazamiento", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".hero h1 span").first()).toHaveCSS(
    "animation-name",
    "hero-line-settle",
  );
  await expect(page.locator(".hero h1 span").first()).toHaveCSS("opacity", "1");
  await expect(
    page.getByRole("link", { name: "Explorar proyectos" }),
  ).toBeInViewport();
  await expect(page.locator(".hero h1 u")).toHaveCSS(
    "animation-name",
    "draw-underline",
  );
  await expect(page.locator(".hero .cv-download")).toHaveCSS(
    "animation-name",
    "action-arrive",
  );
  const hero = page.locator(".scene").first();
  await expect(hero).toHaveAttribute("data-pinned", "");
  await hero.evaluate((track) =>
    scrollBy({
      top: track.getBoundingClientRect().top - 85 + 160,
      behavior: "instant",
    }),
  );
  await expect
    .poll(() =>
      hero.evaluate((el) => Number(el.style.getPropertyValue("--scene"))),
    )
    .toBeGreaterThan(0);

  const examples = page.locator("#enfoque article");
  const plate = page.locator(".method-plate");
  for (const step of [2, 0]) {
    await center(examples.nth(step).locator("h3"));
    await expect(plate).toHaveAttribute("data-stage", String(step));
  }

  await openGuide(page);
  await expect(
    page.getByRole("heading", { name: "Del audio a los subtítulos" }),
  ).toBeInViewport();
  const steps = page.locator(".sequence > li");
  const pipeline = page.locator(".pipeline");
  for (const step of [3, 1]) {
    await center(steps.nth(step).locator("h3"));
    await expect(pipeline).toHaveAttribute("data-guided-stage", String(step));
    await expect(pipeline.locator("[data-completed]")).toHaveCount(step);
  }
  const lastStage = pipeline.getByRole("button", { name: "Salida" });
  await lastStage.focus();
  await page.keyboard.press("Enter");
  await expect(lastStage).toBeFocused();
  await expect(lastStage).toHaveAttribute("aria-pressed", "true");
});

test("Revelado móvil con scroll libre y alternativa sin movimiento", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#enfoque");
  await expect(page.locator("[data-pinned]")).toHaveCount(0);
  await expect(page.locator(".method-plate")).toBeHidden();
  const heading = page.getByRole("heading", { name: "Cómo trabajo" });
  await expect(heading).toBeInViewport();
  await expect(heading).toHaveAttribute("data-entered", "");
  await openGuide(page);
  await expect(page.locator(".narrative")).toHaveAttribute(
    "data-guided",
    "false",
  );
  const lastStep = page.locator(".sequence > li").last();
  await center(lastStep);
  await expect(lastStep).toHaveAttribute("data-entered", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-entered]")).toHaveCount(0);
  await expect(lastStep.locator("h3")).toHaveCSS("animation-name", "none");
  await expect(lastStep).toBeInViewport();
});

test("Los casos abren con título, escultura y captura animados", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/proyectos/marketing-crm/");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveCSS("animation-name", "case-headline");
  await expect(title).toHaveAccessibleName("Marketing CRM");
  await expect(title.locator("span").nth(1)).toHaveCSS(
    "animation-delay",
    "0.095s",
  );
  const role = page.locator(".case-summary > div").first();
  await center(role);
  await expect(role).toHaveAttribute("data-entered", "");
  await expect(role.getByRole("heading")).toHaveCSS(
    "animation-name",
    "editorial-title",
  );
  const sculpture = page.locator(".study .detail .art");
  await expect
    .poll(() =>
      sculpture.evaluate((el) => getComputedStyle(el, "::after").animationName),
    )
    .toBe("case-sweep");
  const cover = page.locator(".case-cover");
  await center(cover);
  await expect(cover).toHaveAttribute("data-entered", "");
  await expect(cover.locator("img")).toHaveCSS(
    "animation-name",
    "editorial-image",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title).toHaveCSS("animation-name", "none");
  await expect(role).not.toHaveAttribute("data-entered", "");
  await expect(role.getByRole("heading")).toHaveCSS("animation-name", "none");
  await expect(title.locator("span").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(cover.locator("img")).toHaveCSS("animation-name", "none");
});

test("El explorador selecciona un proyecto y abre su caso en dos toques", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("link", { name: "Explorar proyectos" }).tap();
    const selectors = page.getByRole("group", { name: "Seleccionar proyecto" });
    await expect(selectors.getByRole("button")).toHaveCount(6);
    const bi = selectors.getByRole("button", { name: /BI-OLIST/ });
    await bi.tap();
    await expect(bi).toHaveAttribute("aria-current", "true");
    await expect(page.locator(".collection h3")).toHaveText("BI-OLIST");
    await expect(page).toHaveURL(/\/#proyectos$/);
    await expect(selectors).toBeInViewport({ ratio: 1 });
    const open = page.getByRole("link", { name: "Abrir caso BI-OLIST" });
    await expect(open).toBeInViewport({ ratio: 1 });
    await open.tap();
    await expect(page).toHaveURL(/\/proyectos\/bi-olist\/$/);
    await expect(page.getByRole("heading", { name: "Mi rol", exact: true })).toBeVisible();
    await expect(page.locator(".case-summary .proof")).toHaveAttribute("href", /^https:\/\/github\.com\//);
    await page.getByRole("link", { name: "Todos los proyectos" }).tap();
    await expect(page.getByRole("button", { name: /BI-OLIST/ })).toHaveAttribute("aria-current", "true");
  } finally {
    await context.close();
  }
});
