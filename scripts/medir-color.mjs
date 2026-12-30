// Comparación de píxeles opacos en la pose frontal, sin incluir suelo ni fondo.
import { chromium } from "playwright";
import { readFile, readdir } from "node:fs/promises";
const folder = process.argv[2] || "public/esculturas";
const theme = process.argv[3] || "oscuro";
const browser = await chromium.launch({
  channel: process.env.CI ? "chromium" : "chrome",
});
try {
  const page = await browser.newPage();
  const rows = [];
  for (const file of (await readdir(folder)).filter((f) =>
    f.endsWith("-cycles.webp"),
  )) {
    const urls = await Promise.all(
      [file.replace("cycles", theme), file].map(
        async (f) =>
          "data:image/webp;base64," +
          (await readFile(folder + "/" + f, "base64")),
      ),
    );
    // Para comparar dos versiones exactamente sobre la misma máscara.
    if (process.argv[4])
      urls.push(
        "data:image/webp;base64," +
          (await readFile(
            process.argv[4] + "/" + file.replace("cycles", theme),
            "base64",
          )),
      );
    const results = await page.evaluate(async (urls) => {
      const c = document.createElement("canvas");
      c.width = 960;
      c.height = 600;
      const ctx = c.getContext("2d", { willReadFrequently: true }),
        maps = [];
      for (const src of urls) {
        let img = new Image();
        img.src = src;
        await img.decode();
        ctx.clearRect(0, 0, 960, 600);
        ctx.drawImage(img, 0, 0, 960, 600);
        maps.push(ctx.getImageData(0, 0, 960, 600).data);
      }
      return ["terracota", "marfil"].map((name, k) => {
        const bins = Array.from({ length: 6 }, () => new Uint32Array(256));
        let count = 0,
          error = 0;
        const sat = [0, 0],
          light = [0, 0];
        for (let i = 0; i < maps[0].length; i += 4) {
          if (
            !maps.every(
              (m) =>
                m[i + 3] > 250 &&
                (k
                  ? m[i] > 110 && m[i] - m[i + 1] < 32 && m[i] >= m[i + 2]
                  : m[i] - m[i + 1] > 38 && m[i] - m[i + 2] > 56 && m[i] > 100),
            )
          )
            continue;
          count++;
          for (let j = 0; j < 2; j++) {
            const m = maps[j],
              hi = Math.max(m[i], m[i + 1], m[i + 2]),
              lo = Math.min(m[i], m[i + 1], m[i + 2]);
            sat[j] +=
              (100 * (hi - lo)) / Math.max(1, 255 - Math.abs(hi + lo - 255));
            light[j] += (hi + lo) / 5.1;
            for (let d = 0; d < 3; d++) bins[3 * j + d][m[i + d]]++;
          }
          for (let d = 0; d < 3; d++)
            error += Math.abs(maps[0][i + d] - maps[1][i + d]) / 3;
        }
        if (count < 500) throw Error("Muestra insuficiente");
        return {
          name,
          count,
          stats: [...sat, ...light, error].map((x) => x / count),
          bins: bins.map((b) => Array.from(b)),
        };
      });
    }, urls);
    rows.push(results);
    console.log(
      file,
      results
        .map((r) => r.stats.map((x) => x.toFixed(1)).join(" "))
        .join(" | "),
    );
  }
  if (rows.length !== 6) throw Error("Se esperaban las seis esculturas");
  for (const k of [0, 1]) {
    const family = rows.map((pair) => pair[k]);
    console.log(
      family[0].name,
      "S web/Cycles, L web/Cycles, error RGB",
      family[0].stats
        .map((_, i) =>
          (
            family.reduce((sum, r) => sum + r.stats[i], 0) / family.length
          ).toFixed(2),
        )
        .join(" "),
    );
    for (let d = 0; d < 6; d++) {
      const hist = Array.from(
        { length: 256 },
        (_, i) =>
          family.reduce((sum, r) => sum + r.bins[d][i] / r.count, 0) /
          family.length,
      );
      console.log(
        "RGBRGB"[d],
        [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98]
          .map((p) => {
            let t = 0;
            return hist.findIndex((x) => (t += x) >= p);
          })
          .join(" "),
      );
    }
  }
} finally {
  await browser.close();
}
