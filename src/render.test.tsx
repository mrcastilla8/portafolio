import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";
const html = renderToStaticMarkup(<App />);
test("incluye los tres repositorios en el HTML", () => {
  for (const repo of ["Live-Whisper-Assistant", "Marketing-CRM", "JP-SAC"])
    assert.ok(html.includes("github.com/mrcastilla8/" + repo));
});
test("cada ancla interna tiene destino", () => {
  for (const [, id] of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(id === "inicio" || html.includes('id="' + id + '"'));
});
