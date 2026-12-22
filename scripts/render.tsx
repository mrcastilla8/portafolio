import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import App from "../src/App";
import { projects, casePath } from "../src/content";

const template = readFileSync("dist/index.html", "utf8");
for (const project of [undefined, ...projects]) {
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
    html.replace(
      '<div id="root"></div>',
      () =>
        '<div id="root">' +
        renderToString(<App project={project} />) +
        "</div>",
    ),
  );
}
