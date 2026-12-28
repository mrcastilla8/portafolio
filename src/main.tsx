import { hydrateRoot, createRoot } from "react-dom/client";
import "@fontsource-variable/sora/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import "./projects.css";
import "./editorial.css";
import "./data-story.css";
import "./sculpture.css";
import App from "./App";
import { projects, casePath } from "./content";
const experiment = new URLSearchParams(location.search).get("esculturas");
let enabled = experiment === "1";
try {
  if (experiment === "1" || experiment === "0")
    sessionStorage.setItem("esculturas", experiment);
  enabled = sessionStorage.getItem("esculturas") === "1";
} catch {
  // En navegación restringida, solo se conserva la elección de esta URL.
}
if (enabled) document.documentElement.dataset.esculturas = "true";

const project = projects.find(
  (p) => casePath(p) === location.pathname.replace(/\/?(index\.html)?$/, "/"),
);
const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, <App project={project} />);
else createRoot(root).render(<App project={project} />);
