import { indexReading } from "../src/reading";
import { stories, approach, bySlug } from "../src/stories";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import App from "../src/App";
import { projects, casePath } from "../src/content";

for (const entry of approach) bySlug(entry.slug);
if (new Set(projects.map(casePath)).size !== projects.length)
  throw new Error("Rutas de proyecto duplicadas");
for (const project of projects) {
  const story = stories[project.slug];
  if (
    story?.steps.length !== 4 ||
    story.steps.some(([name, text]) => !name || !text)
  )
    throw new Error("Guion incompleto: " + project.slug);
}
const template = readFileSync("dist/index.html", "utf8");
const pages = [undefined, ...projects].map((project) => ({
  project,
  markup: renderToString(<App project={project} />),
}));
const weights = indexReading(pages.map((page) => page.markup));
const marker =
  '<script id="reading-index" type="application/json">' +
  JSON.stringify(weights).replaceAll("<", "\\u003c") +
  "</script>";
for (const { project, markup } of pages) {
  const dir = project ? "dist" + casePath(project) : "dist/";
  mkdirSync(dir, { recursive: true });
  const html = project
    ? template
        .replace(
          /<title>.*?<\/title>/,
          "<title>" + project.name + " · Marco Castilla</title>",
        )
        .replace(
          /(<meta\s+name="description"\s+content=")[^"]+"/,
          "$1" + project.solution + '"',
        )
    : template;
  writeFileSync(
    dir + "index.html",
    html
      .replace("</head>", marker + "</head>")
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + markup + "</div>",
      ),
  );
}
