export type Weights = Record<string, number>;
export const key = "portafolio:lectura:v1";
// Solo cuentan unidades de texto marcadas, nunca la distancia de desplazamiento.
export function indexReading(pages: string[]) {
  const weights: Weights = {};
  for (const html of pages) {
    for (const [, , id, body] of html.matchAll(
      /<(p|h1|h2|h3|code)\b[^>]*data-read="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g,
    )) {
      if (Object.hasOwn(weights, id))
        throw new Error("Lectura duplicada: " + id);
      const words = body.replace(/<[^>]*>/g, " ").match(/[\p{L}\p{N}]+/gu);
      if (!words?.length) throw new Error("Bloque vacío: " + id);
      weights[id] = words.length;
    }
  }
  return weights;
}
export function restoreReading(raw: string | null, weights: Weights) {
  const seen = new Set<string>();
  try {
    const ids = JSON.parse(raw ?? "[]");
    if (Array.isArray(ids))
      for (const id of ids)
        if (typeof id === "string" && Object.hasOwn(weights, id)) seen.add(id);
  } catch {
    /* La sesión puede contener una versión dañada. */
  }
  return seen;
}
export function fraction(weights: Weights, seen: Set<string>) {
  let total = 0,
    read = 0;
  for (const [id, n] of Object.entries(weights)) {
    total += n;
    if (seen.has(id)) read += n;
  }
  return total ? read / total : 0;
}
