import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const output = process.argv[3] || "test-results/base-esculturas";
await mkdir(output, { recursive: true });
const results = [];
const gallery = process.argv.includes("--esculturas");
for (const webgl of [false, true]) {
  const browser = await chromium.launch({
    channel: process.env.CI ? "chromium" : "chrome",
    args: webgl
      ? ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
      : ["--disable-webgl"],
  });
  try {
    for (const width of [390, 1440])
      for (const colorScheme of ["light", "dark"])
        for (const home of [true, false]) {
          const page = await browser.newPage({
            viewport: { width, height: width === 390 ? 844 : 900 },
            colorScheme,
            hasTouch: width === 390,
          });
          const session = await page.context().newCDPSession(page);
          await page.addInitScript(() => {
            window.draws = 0;
            if (window.WebGL2RenderingContext) {
              const proto = WebGL2RenderingContext.prototype;
              for (const key of [
                "drawArrays",
                "drawElements",
                "drawElementsInstanced",
                "drawArraysInstanced",
              ]) {
                const draw = proto[key];
                proto[key] = function (...args) {
                  window.draws++;
                  return draw.apply(this, args);
                };
              }
            }
          });
          const id = [
            home ? "portada" : "live-whisper",
            width,
            colorScheme,
            webgl ? "gl" : "html",
          ].join("-");
          await page.goto(
            new URL(
              (home ? "/" : "/proyectos/live-whisper/") +
                (gallery ? "" : "?esculturas=0"),
              process.argv[2] || "http://127.0.0.1:4173",
            ).href,
          );
          await page.evaluate(() => document.fonts.ready);
          const stage = page.locator(gallery ? ".art" : ".stage").first();
          await stage.evaluate((el) =>
            el.scrollIntoView({ block: "center", behavior: "instant" }),
          );
          if (webgl)
            await page
              .locator(
                gallery
                  ? ".art canvas[data-ready]"
                  : ".stage canvas[data-ready]",
              )
              .first()
              .waitFor({ timeout: 20000 });
          if (gallery && webgl)
            await page
              .locator(".art canvas[data-entry=reposo]")
              .waitFor({ timeout: 25000 });
          await page.waitForTimeout(1800);
          const metrics = await page.evaluate(async () => {
            const frames = [];
            let last = performance.now();
            for (let i = 0; i < 30; i++) {
              await new Promise(requestAnimationFrame);
              const now = performance.now();
              frames.push(now - last);
              last = now;
            }
            const before = window.draws;
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return {
              loadMs: Math.round(
                performance.getEntriesByType("navigation")[0].loadEventEnd,
              ),
              bytes: performance
                .getEntriesByType("resource")
                .reduce((s, r) => s + r.transferSize, 0),
              frameP95ms: +frames.sort((a, b) => a - b)[28].toFixed(1),
              draws1s: window.draws - before,
              canvas: document.querySelectorAll("canvas").length,
            };
          });
          if (gallery && webgl) {
            await page
              .locator(".art-tools")
              .getByText("Pausar movimiento")
              .click();
            await page.waitForTimeout(900);
            metrics.pausedDraws = await page.evaluate(async () => {
              const a = window.draws;
              await new Promise((resolve) => setTimeout(resolve, 1000));
              return window.draws - a;
            });
          }
          const { usedSize } = await session.send("Runtime.getHeapUsage");
          results.push({
            id,
            ...metrics,
            heapMiB: +(usedSize / 1048576).toFixed(1),
          });
          console.log(id, metrics.draws1s);
          await page.screenshot({
            path: output + "/" + id + ".jpg",
            quality: 82,
          });
          await page.close();
        }
  } finally {
    await browser.close();
  }
}
await writeFile(
  output + "/medidas.json",
  JSON.stringify(results, null, 2) + "\n",
);
