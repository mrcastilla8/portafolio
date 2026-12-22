import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";
import { projects, casePath } from "./content";
const html = renderToStaticMarkup(<App />);
test("cuatro proyectos con recursos locales y enlaces permanentes", () => {
  assert.equal(new Set(projects.map((p) => p.slug)).size, 4);
  for (const p of projects) {
    assert.ok(html.includes('href="' + p.repo + '"'));
    assert.ok(html.includes('href="' + casePath(p) + '"'));
    for (const suffix of ["", "-800"])
      assert.ok(existsSync("public/proyectos/" + p.slug + suffix + ".webp"));
    const detail = renderToStaticMarkup(<App project={p} />);
    for (const text of [
      p.role,
      p.architecture,
      p.challenge,
      p.image.alt,
      ...p.sources.map((s) => s[1]),
    ])
      assert.ok(detail.includes(text), text);
  }
});
test("cada ancla interna tiene destino", () => {
  for (const [, id] of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(id === "inicio" || html.includes('id="' + id + '"'));
});
