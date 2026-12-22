import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from "lucide-react";
import { casePath, projects, type Project } from "./content";

function Capture({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  const { slug, image } = project;
  const file = "/proyectos/" + slug;
  return (
    <figure>
      <a className="photo" href={file + ".webp"}>
        <span className="capture">
          <img
            src={file + ".webp"}
            srcSet={
              file + "-800.webp 800w, " + file + ".webp " + image.width + "w"
            }
            sizes={
              large
                ? "(max-width: 1120px) 90vw, 1000px"
                : "(max-width: 850px) 90vw, (max-width: 1333px) 43vw, 580px"
            }
            loading={large ? "eager" : "lazy"}
            decoding="async"
            width={image.width}
            height={image.height}
            alt={image.alt}
          />
        </span>
        <span className="legend">
          {image.caption}
          <span className="enlarge">
            <Maximize2 aria-hidden="true" />
            Ampliar
          </span>
        </span>
      </a>
    </figure>
  );
}
function Flow({ project }: { project: Project }) {
  return (
    <ol className="flow" aria-label={"Flujo de " + project.name}>
      {project.flow.map((step, index) => (
        <li key={step}>
          {index !== 0 && <ArrowRight aria-hidden="true" />}
          {step}
        </li>
      ))}
    </ol>
  );
}
function CodeLink({ project }: { project: Project }) {
  return (
    <a
      className="source"
      href={project.repo}
      aria-label={"Código de " + project.name}
    >
      Código <ArrowUpRight />
    </a>
  );
}
export function Projects() {
  return (
    <section tabIndex={-1} id="proyectos">
      <small>Trabajo seleccionado</small>
      <h2>Proyectos destacados</h2>
      <div className="collection">
        {projects.map((project) => (
          <article key={project.slug}>
            <Capture project={project} />
            <small>{project.category}</small>
            <h3>{project.name}</h3>
            <p>
              {project.problem} {project.solution}
            </p>
            <Flow project={project} />
            <p>
              <strong>Mi aporte. </strong>
              {project.role}
            </p>
            <code>{project.stack}</code>
            <div className="actions">
              <a
                className="btn"
                href={casePath(project)}
                aria-label={"Ver caso de " + project.name}
              >
                Ver caso <ArrowRight />
              </a>
              <CodeLink project={project} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Study({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article className="study">
      <a className="back" href="/#proyectos">
        <ArrowLeft /> Todos los proyectos
      </a>
      <small>{p.category}</small>
      <h1>{p.name}</h1>
      <p className="lead">
        {p.problem} {p.solution}
      </p>
      <code>{p.stack}</code>
      <Capture project={p} large />
      <div className="reading">
        <h2>Quién lo usa</h2>
        <p>{p.context}</p>
        <h2>Cómo funciona</h2>
        <Flow project={p} />
        <p>{p.architecture}</p>
        <h2>Decisiones de diseño</h2>
        <p>{p.decision}</p>
        <h2>El reto técnico</h2>
        <p>{p.challenge}</p>
        <h2>Mi participación</h2>
        <p>{p.role}</p>
        <div className="sources">
          <CodeLink project={p} />
          {p.sources.map(([label, url]) => (
            <a key={url} href={url}>
              {label} <ArrowUpRight />
            </a>
          ))}
        </div>
      </div>
      <a className="next" href={casePath(next)}>
        Siguiente caso · {next.name}
        <ArrowRight />
      </a>
    </article>
  );
}
