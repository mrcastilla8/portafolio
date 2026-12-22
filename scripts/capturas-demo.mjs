// Solo navegadores efímeros y servidores de desarrollo en loopback.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const out = "private/demo";
const campaign = { id: 7, nombre: "Órbita · Datos de demostración" };
const agent = "Demo Aurora";
const calls = [
  ["Nube", "INTERESADO", 185, "PROCESANDO"],
  ["Cometa", "VENTA", 314, "COMPLETADO"],
  ["Brisa", "CONTACTADO", 92, "COMPLETADO"],
  ["Estrella", "NO_INTERESADO", 66, "COMPLETADO"],
  ["Bosque", "INTERESADO", 175, "COMPLETADO"],
  ["Arena", "BUZON", 24, "COMPLETADO"],
  ["Luna", "CONTACTADO", 128, "COMPLETADO"],
].map(([alias, resultado, duracionSegundos, estadoProcesamiento], i) => ({
  id: i + 1,
  idLead: 101 + i,
  idCampania: 7,
  idAgente: 1,
  nombreCampania: campaign.nombre,
  nombreAgente: agent,
  nombreLead: "Demo " + alias,
  fechaHora: "2026-12-15T" + (16 - i) + ":20:00",
  resultado,
  duracionSegundos,
  estadoProcesamiento,
}));
const records = [
  [
    "projects",
    "Detección de fugas de agua en redes urbanas",
    "Sensores de presión para localizar pérdidas de agua en una red experimental.",
    "VRIP",
    "En Ejecución",
  ],
  [
    "investigators",
    "Investigadora Demo Nébula",
    "Línea de investigación en calidad del agua y monitoreo ambiental.",
    "RENACYT",
    "Activo",
  ],
  [
    "publications",
    "Calidad del agua en humedales urbanos",
    "Análisis de turbidez y temperatura con estaciones de bajo consumo.",
    "RAIS",
    "Concluido",
  ],
  [
    "projects",
    "Reúso de agua en jardines experimentales",
    "Evaluación de filtros para recuperar agua de riego.",
    "RAIS",
    "En Evaluación",
  ],
  [
    "investigators",
    "Investigador Demo Prisma",
    "Modelos climáticos para sistemas de riego.",
    "RENACYT",
    "Activo",
  ],
  [
    "publications",
    "Modelos de demanda energética en sistemas de riego",
    "Estudio comparativo de series de sensores simuladas.",
    "RAIS",
    "Concluido",
  ],
].map(([type, title, excerpt, source, status], i) => ({
  type,
  title,
  excerpt,
  source,
  status,
  id: "DEMO-0" + (i + 1),
  date: "2026-0" + (9 - i) + "-12",
  details: { tipo_publicacion: "Artículo", categoria_renacyt: "Nivel IV" },
}));
function fixture(url) {
  const path = url.pathname;
  if (path.endsWith("/auth/me"))
    return {
      userId: 1,
      agentId: 1,
      username: agent,
      roles: ["AGENTE"],
      activo: true,
      puedeAccederTelefonia: true,
      campaniasTelefonicas: [7],
    };
  if (path.endsWith("/campanias-telefonicas")) return { data: [campaign] };
  if (path.endsWith("/grabaciones"))
    return {
      data: {
        content: calls,
        totalElements: calls.length,
        totalPages: 1,
        number: 0,
        size: 20,
        first: true,
        last: true,
      },
    };
  if (path.endsWith("/search")) {
    const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const items = records.filter(
      (row) =>
        ["type", "source", "status"].every(
          (key) =>
            !url.searchParams.has(key) ||
            url.searchParams.getAll(key).includes(row[key]),
        ) &&
        (row.title + " " + row.excerpt)
          .toLowerCase()
          .includes(query),
    );
    return {
      items,
      total: items.length,
      page: 1,
      pages: 1,
      limit: 10,
      counts: Object.fromEntries(
        ["projects", "investigators", "publications"].map((type) => [
          type,
          items.filter((r) => r.type === type).length,
        ]),
      ),
    };
  }
  return { data: [] };
}
if (process.argv.includes("--verificar-fixtures")) {
  const { default: assert } = await import("node:assert/strict");
  const search = (params) => fixture(new URL("/search" + params, "http://localhost"));
  assert.deepEqual(search("").items, records);
  assert.deepEqual(search("?q="), search(""));
  assert.deepEqual(search("?q=+"), search(""));
  assert.equal(search("?type=projects").total, 2);
  assert.equal(search("?q=agua").total, 4);
  assert.deepEqual(search("?q=+AGUA+").counts, {
    projects: 2,
    investigators: 1,
    publications: 1,
  });
  assert.equal(search("?q=agua&type=publications").total, 1);
  assert.equal(search("?q=inexistente").total, 0);
  console.log("SGPI: 8 comprobaciones locales correctas");
  process.exit(0);
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [name, port, path] of [
    ["sgpi", 5192, "/"],
    ["marketing-crm", 5191, "/marketing/campanas/telefonicas/grabaciones"],
  ]) {
    const origin = "http://127.0.0.1:" + port;
    const page = await browser.newPage({
      viewport: { width: 1440, height: 970 },
      locale: "es-PE",
      serviceWorkers: "block",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (
        url.origin === origin &&
        req.method() === "GET" &&
        !url.pathname.startsWith("/api/")
      )
        return route.continue();
      if (
        ["fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname) &&
        req.resourceType().match(/^(font|stylesheet)$/)
      )
        return route.continue();
      if (url.origin === "http://127.0.0.1:5999")
        return route.fulfill({
          json: req.method() === "GET" ? fixture(url) : {},
          headers: {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Headers": "*",
          },
        });
      return route.abort();
    });
    if (port === 5191)
      await page.addInitScript(() =>
        localStorage.setItem("jwt_token", "demo-local"),
      );
    await page.goto(origin + path, { timeout: 90000 });
    if (port === 5192) {
      await page
        .getByText("Datos de demostración", { exact: true })
        .first()
        .waitFor();
      await page.getByPlaceholder(/Buscar por título/).fill("agua");
      await page
        .getByRole("button", { name: "Buscar", exact: true })
        .click({ timeout: 3000 });
      await page
        .getByText(/Nébula/)
        .first()
        .waitFor({ timeout: 8000 });
    } else {
      await page
        .locator("select")
        .filter({ hasText: "Todas las campañas" })
        .selectOption("7", { timeout: 8000 });
      await page.getByText("Demo Cometa").first().waitFor();
    }
    await page.evaluate(() => document.fonts.ready);
    if (errors.length) throw new Error(errors.join(" / "));
    await page.screenshot({ path: out + "/" + name + ".png", fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}
