import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.env.CI ? "chromium" : "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  await mkdir("public/esculturas", { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1060 },
  });
  page.on("pageerror", (e) => console.log(e.message));
  const root = process.argv[2] || "http://127.0.0.1:4192";
  const slugs = [
    "live-whisper",
    "marketing-crm",
    "sgpi",
    "productos-ofertas",
    "bi-olist",
    "hm-fashion",
  ];
  const only = process.argv[3];
  if (only && !slugs.includes(only)) throw Error("Escultura desconocida");
  for (const slug of only ? [only] : slugs) {
    for (const theme of ["oscuro", "claro"]) {
      for (const separate of slug === "productos-ofertas"
        ? [false, true]
        : [false]) {
        await page.emulateMedia({
          colorScheme: theme === "claro" ? "light" : "dark",
        });
        await page.goto(
          root + "/proyectos/" + slug + "/?esculturas=1&render=1",
        );
        await page.addStyleTag({
          content:
            "html,body,.study,.art{background:transparent!important}body *{visibility:hidden!important;animation:none!important;transition:none!important}.sculpture.detail .art{position:fixed!important;top:0;left:0;width:960px;height:600px;z-index:9999}.art canvas{visibility:visible!important;filter:none!important}",
        });
        const canvas = page.locator(".art canvas[data-ready][data-finish=studio]");
        await canvas.waitFor({ timeout: 12000 });
        if (separate)
          await page
            .locator(".art")
            .evaluate((el) => (el.dataset.choice = "0"));
        await page.waitForTimeout(600);
        const data = await canvas.screenshot({ omitBackground: true });
        const url = await page.evaluate(async (raw) => {
          const img = new Image();
          img.src = "data:image/png;base64," + raw;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = 960;
          c.height = 600;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, 960, 600);
          if (
            !ctx
              .getImageData(0, 0, 960, 600)
              .data.some((v, i) => i % 4 === 3 && v > 0)
          )
            throw Error("Lienzo vacío");
          return c.toDataURL("image/webp", 0.93).split(",")[1];
        }, data.toString("base64"));
        await writeFile(
          "public/esculturas/" +
            slug +
            (separate ? "-separados" : "") +
            "-" +
            theme +
            ".webp",
          Buffer.from(url, "base64"),
        );
        console.log(slug, theme, url.length);
      }
    }
  }
} finally {
  await browser.close();
}
