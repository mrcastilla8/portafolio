import { colorLut } from "./colorEstudio";
import { progressAt } from "./Progress";
import { projectAt } from "./timeline";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";
import { projects, casePath } from "./content";
const html = renderToStaticMarkup(<App />);
test("seis proyectos con recursos locales y enlaces permanentes", () => {
  assert.equal(new Set(projects.map((p) => p.slug)).size, 6);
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
      assert.ok(detail.includes(text.replaceAll("&", "&amp;")), text);
  }
});
test("cada ancla interna tiene destino", () => {
  for (const [, id] of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(id === "inicio" || html.includes('id="' + id + '"'));
});

test("la portada distingue los seis aportes y reserva los flujos para los casos", () => {
  assert.ok(!html.includes('class="blueprint"'));
  for (const p of projects) {
    for (const text of [
      p.name,
      p.summary,
      p.highlight,
      p.technologies.join(" · "),
    ]) {
      assert.ok(html.includes(text.replaceAll("&", "&amp;")), text);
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

test("avance reversible y límites del desplazamiento", () => {
  assert.equal(progressAt(0, 0), 0);
  assert.equal(progressAt(-4, 100), 0);
  assert.equal(progressAt(50, 100), 0.5);
  assert.equal(progressAt(100, 100.25), 1);
  assert.equal(progressAt(200, 100), 1);
  assert.equal(progressAt(25, 100), 0.25);
});
test("una sola barra por ruta sin marcadores secundarios", () => {
  for (const project of [undefined, ...projects]) {
    const html = renderToStaticMarkup(<App project={project} />);
    assert.equal(html.match(/role="progressbar"/g)?.length, 1);
    assert.ok(!html.includes("data-read="));
  }
});

test("Los recorridos de datos incluyen cálculos y evidencia sin JavaScript", () => {
  const markup = (slug: string) =>
    renderToStaticMarkup(
      <App project={projects.find((p) => p.slug === slug)!} />,
    );
  const bi = markup("bi-olist");
  const hm = markup("hm-fashion");
  for (const page of [bi, hm])
    assert.equal(page.match(/class="flow-frame"/g)?.length, 4);
  for (const text of [
    "DISTINCTCOUNT",
    "COUNT_BIG",
    "13.221.498,11",
    "R10_AuditoriaETL.pdf",
  ])
    assert.ok(bi.includes(text), text);
  for (const text of [
    "basket-grid",
    "rule-bars",
    "datos sintéticos",
    "SARIMA",
    "similitud coseno",
  ])
    assert.ok(hm.includes(text), text);
});

test("la calibración de estudio conserva extremos y gradaciones en ambas rutas", () => {
  for (const full of [true, false]) {
    const lut = colorLut(full);
    const data = lut.image.data as Uint8Array;
    for (const row of [0, 1])
      for (let channel = 0; channel < 3; channel++) {
        const offset = row * 1024 + channel;
        assert.equal(data[offset], 0);
        assert.equal(data[offset + 1020], 255);
        for (let i = 4; i < 1024; i += 4)
          assert.ok(data[offset + i] >= data[offset + i - 4]);
      }
    assert.equal(data[4 * (full ? 72 : 66) + 2], 51);
    assert.equal(data[1024 + 4 * (full ? 161 : 154) + 2], 168);
    lut.dispose();
  }
});
