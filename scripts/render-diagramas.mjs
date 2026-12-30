import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.env.CI ? "chromium" : "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1240, height: 940 },
    deviceScaleFactor: 2,
  });
  const seen = new Set();
  await mkdir("public/diagramas", { recursive: true });
  for (const slug of [
    "live-whisper",
    "sgpi",
    "productos-ofertas",
    "hm-fashion",
    "marketing-crm",
    "bi-olist",
  ]) {
    await page.goto(
      (process.argv[2] || "http://127.0.0.1:4192") +
        "/proyectos/" +
        slug +
        "/#arquitectura",
    );
    await page
      .locator(
        '.exhibit[data-mode="1"] canvas[data-ready][data-moving="false"]',
      )
      .waitFor({ timeout: 16000 });
    await page.addStyleTag({
      content:
        "html,body,.stage,.exhibit{background:transparent!important} body *{visibility:hidden!important}.stage canvas{visibility:visible!important}",
    });
    for (const el of await page.locator(".model-slot").all()) {
      const id = await el.getAttribute("data-model");
      if (seen.has(id)) continue;
      const clip = await el.boundingBox();
      const data = await page.screenshot({ clip, omitBackground: true });
      const url = await page.evaluate(async (raw) => {
        const img = new Image();
        img.src = "data:image/png;base64," + raw;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = 116;
        canvas.height = 116;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, 116, 116);
        const alpha = ctx
          .getImageData(0, 0, 116, 116)
          .data.filter((_, i) => i % 4 === 3);
        const count = alpha.filter((a) => a > 150).length;
        if (count < 500 || count > 12500)
          throw Error("Captura no válida " + count);
        return canvas.toDataURL("image/webp", 0.98).split(",")[1];
      }, data.toString("base64"));
      await writeFile(
        "public/diagramas/" + id + ".webp",
        Buffer.from(url, "base64"),
      );
      seen.add(id);
      console.log(id);
    }
  }
  if (seen.size !== 7) throw Error("Faltan modelos");
} finally {
  await browser.close();
}
