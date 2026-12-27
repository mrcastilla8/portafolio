import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: process.env.CI ? "chromium" : "chrome",
  args: ["--disable-webgl"],
});
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0, long: 0 };
      for (const type of [
        "layout-shift",
        "largest-contentful-paint",
        "longtask",
      ]) {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (type === "layout-shift" && !entry.hadRecentInput)
              window.metrics.cls += entry.value;
            if (type === "largest-contentful-paint")
              window.metrics.lcp = entry.startTime;
            if (type === "longtask") window.metrics.long++;
          }
        }).observe({ type, buffered: true });
      }
    });
    await page.goto(process.argv[2] ?? "http://127.0.0.1:4173");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    console.log(
      width,
      await page.evaluate(async () => {
        const frame = () =>
          new Promise((resolve) => requestAnimationFrame(resolve));
        const initialLcp = window.metrics.lcp;
        const intervals = [];
        let last = await frame();
        for (let i = 1; i <= 120; i++) {
          scrollTo({
            top:
              ((document.documentElement.scrollHeight - innerHeight) * i) / 120,
            behavior: "instant",
          });
          const now = await frame();
          intervals.push(now - last);
          last = now;
        }
        const before = window.metrics.long;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return {
          ...window.metrics,
          initialLcp,
          slow: intervals.filter((ms) => ms > 33.4).length,
          idleLong: window.metrics.long - before,
        };
      }),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
