import { indexReading, restoreReading, fraction } from "./reading";
import { projectAt } from "./timeline";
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

import { axis, advance, travel, burst, tick } from "./pendulum";
test("El impacto conserva la velocidad y refleja el recorrido restante", () => {
  for (const sign of [-1, 1]) {
    const a = { ...axis(), position: 0.99 * sign, velocity: 3 * sign };
    assert.equal(travel(a, tick), 3 * sign);
    assert.equal(a.velocity, -3 * sign);
    assert.ok(Math.abs(a.position - 0.985 * sign) < 1e-8);
  }
  assert.deepEqual(burst(12, -4), [30, 10]);
  assert.deepEqual(burst(0.1, 0), [0, 0]);
});
test("El agarre sostenido rebota y acaba en reposo sin nuevos impactos", () => {
  const a = { ...axis(), target: 1 };
  const hits: number[] = [];
  for (let i = 0; i < 720; i++) {
    const hit = advance(a, true);
    if (hit) hits.push(hit);
    assert.ok(Math.abs(a.position) <= 1);
  }
  assert.ok(hits.length > 1 && hits.every((v, i) => !i || v < hits[i - 1]));
  assert.equal(a.velocity, 0);
  assert.equal(advance(a, true), 0);
});

test("tramos de proyecto, extremos, inversión y tolerancia", () => {
  assert.equal(projectAt(0.5, 0, 0), -1);
  assert.equal(projectAt(1, 1, 0), 0);
  assert.equal(projectAt(-0.1, 4, 3), 0);
  assert.equal(projectAt(1.2, 4, 0), 3);
  assert.equal(projectAt(0.251, 4, 0), 0);
  assert.equal(projectAt(0.249, 4, 1), 1);
  assert.equal(projectAt(0.28, 4, 0), 1);
  assert.equal(projectAt(0.21, 4, 1), 0);
});

test("lectura proporcional, claves únicas y almacenamiento inválido", () => {
  const weights = indexReading([
    '<p data-read="a">Una <strong>tarea</strong> concreta.</p>',
    '<p data-read="b">Fin</p>',
  ]);
  assert.deepEqual(weights, { a: 3, b: 1 });
  assert.equal(
    fraction(weights, restoreReading('["b","b","caducado"]', weights)),
    0.25,
  );
  assert.equal(fraction(weights, restoreReading('["b","a"]', weights)), 1);
  assert.equal(fraction({}, new Set()), 0);
  for (const invalid of ["{", "false", "[1,2]", "null"])
    assert.equal(restoreReading(invalid, weights).size, 0);
  assert.throws(() => indexReading([html, html]), /duplicada/);
});
test("el índice incluye los resúmenes y los cuatro pasos de cada caso", () => {
  const weights = indexReading([
    html,
    ...projects.map((project) =>
      renderToStaticMarkup(<App project={project} />),
    ),
  ]);
  for (const p of projects) {
    assert.ok(weights["resumen-" + p.slug]);
    for (let i = 0; i < 4; i++) assert.ok(weights[p.slug + "-paso-" + i]);
  }
});
