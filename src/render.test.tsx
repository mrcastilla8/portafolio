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
    for (const node of p.diagram.flat()) {
      assert.ok(
        p.contributions.some((c) =>
          c.evidence.some(([label]) => label === node.proof),
        ),
        node.proof,
      );
      assert.ok(detail.includes(node.connection) && detail.includes(node.work));
    }
    for (const text of [
      p.role,
      ...p.contributions.flatMap((item) => [
        item.title,
        item.detail,
        ...item.evidence.map(([, url]) => url),
      ]),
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

test("la portada distingue los cuatro aportes y reserva los flujos para los casos", () => {
  assert.ok(!html.includes('class="blueprint"'));
  for (const p of projects) {
    for (const text of [
      p.name,
      p.summary,
      p.highlight,
      p.technologies.join(" · "),
    ]) {
      assert.ok(html.includes(text), text);
    }
    for (const [text, min] of [
      [p.summary, 15],
      [p.highlight, 12],
    ] as const) {
      const words = text.trim().split(/\s+/).length;
      assert.ok(words >= min && words <= 25, text);
    }
    assert.ok(!html.includes(p.role));
    assert.ok(p.contributions.length >= 3 && p.contributions.length <= 5);
    for (const { evidence } of p.contributions) {
      assert.ok(evidence.length);
      for (const [, url] of evidence)
        assert.match(
          url,
          /^https:\/\/github\.com\/[^/]+\/[^/]+\/(commit\/[a-f0-9]{40}$|pull\/\d+$|blob\/[a-f0-9]{40}\/.+)/,
        );
    }
  }
});
