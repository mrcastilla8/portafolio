// Herramienta opcional fuera de la compilación. Ver docs/FASE_2.md.
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const sharp = createRequire(
  new URL("../private/demo/package.json", import.meta.url),
)("sharp");
for (const slug of ["live-whisper", "marketing-crm", "sgpi"]) {
  const input = await readFile("private/demo/" + slug + ".png");
  const base = "public/proyectos/" + slug;
  const full = await sharp(input)
    .webp({ lossless: true, effort: 5 })
    .toBuffer();
  const raw = (img) => sharp(img).removeAlpha().raw().toBuffer();
  assert.ok((await raw(input)).equals(await raw(full)), slug);
  const preview = async (img) =>
    sharp(await sharp(img).removeAlpha().png().toBuffer())
      .resize(800)
      .webp({ quality: 85, effort: 5, smartSubsample: true })
      .toBuffer();
  const small = await preview(input);
  assert.ok(small.equals(await preview(full)), slug);
  for (const [suffix, data] of [
    ["", full],
    ["-800", small],
  ]) {
    const { width, height } = await sharp(data).metadata();
    console.log(slug + suffix, width, height, data.length);
    await writeFile(base + suffix + ".webp", data);
  }
}
