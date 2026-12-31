import { hydrateRoot, createRoot } from "react-dom/client";
import "@fontsource-variable/sora/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import "./projects.css";
import "./editorial.css";
import "./data-story.css";
import "./sculpture.css";
import "./motion.css";
import App from "./App";
import { projects, casePath } from "./content";
const project = projects.find(
  (p) => casePath(p) === location.pathname.replace(/\/?(index\.html)?$/, "/"),
);
const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, <App project={project} />);
else createRoot(root).render(<App project={project} />);
