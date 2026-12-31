import { stories, approach, bySlug } from "../src/stories";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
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
const site = "https://marco-castilla.vercel.app";
const template = readFileSync("dist/index.html", "utf8");
const entries = [undefined, ...projects];
const pages = entries.map((project) => ({
  project,
  markup: renderToString(<App project={project} />),
}));
for (const { project, markup } of pages) {
  const dir = project ? "dist" + casePath(project) : "dist/";
  mkdirSync(dir, { recursive: true });
  const title = project
    ? project.name + " · Marco Castilla"
    : "Marco Castilla · Portafolio de software y datos";
  const description = project
    ? project.highlight
    : "Proyectos de desarrollo web, IA aplicada y datos. Soy estudiante de Ingeniería de Software en la UNMSM y busco prácticas preprofesionales.";
  const url = site + (project ? casePath(project) : "/");
  const social = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={site + "/portafolio-social.jpg"} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Retrato y nombre de Marco Castilla" />
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="es_PE" />
      <meta property="og:site_name" content="Portafolio de Marco Castilla" />
      <meta name="twitter:card" content="summary_large_image" />
    </>,
  );
  const html = template.replace(
    /<title>[^<]*<\/title>\s*<meta\s+name="description"[^>]*>/,
    () => social,
  );
  writeFileSync(
    dir + "index.html",
    html.replace(
      '<div id="root"></div>',
      () => '<div id="root">' + markup + "</div>",
    ),
  );
}

const sitemapUrls = entries.map((project) => {
  const path = project ? casePath(project) : "/";
  return "  <url><loc>" + site + path + "</loc></url>";
});
writeFileSync(
  "dist/sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls,
    "</urlset>",
    "",
  ].join("\n"),
);
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "/sitemap.xml\n",
);
