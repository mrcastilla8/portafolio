import { readFileSync, writeFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import App from "../src/App";
const file = "dist/index.html";
writeFileSync(
  file,
  readFileSync(file, "utf8").replace(
    '<div id="root"></div>',
    () => '<div id="root">' + renderToString(<App />) + "</div>",
  ),
);
