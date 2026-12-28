import { expect, test } from "@playwright/test";

test("el experimento se activa por sesión y conserva las rutas originales", async ({
  page,
}) => {
  const root = page.locator("html");
  await page.goto("/");
  await expect(root).not.toHaveAttribute("data-esculturas", "true");
  await page.goto("/?esculturas=1");
  await expect(root).toHaveAttribute("data-esculturas", "true");
  await page.goto("/proyectos/live-whisper/");
  await expect(root).toHaveAttribute("data-esculturas", "true");
  await expect(page.locator("h1")).toContainText("Live Whisper");
  await page.goto("/?esculturas=0");
  await page.reload();
  await expect(root).not.toHaveAttribute("data-esculturas", "true");
});
