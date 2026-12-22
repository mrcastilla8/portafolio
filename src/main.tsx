import { hydrateRoot, createRoot } from "react-dom/client";
import "@fontsource-variable/sora/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import App from "./App";
const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
