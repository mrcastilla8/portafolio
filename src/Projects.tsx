import { useRef, useState } from "react";
import {
  X,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
} from "lucide-react";
import { casePath, projects, type Project } from "./content";

function Capture({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  const { slug, image } = project;
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const file = "/proyectos/" + slug;
  return (
    <figure>
      <a
        className="photo"
        href={file + ".webp"}
        target="_blank"
        rel="noopener"
        aria-haspopup="dialog"
        onClick={(event) => {
          const dialog = viewer.current;
          if (
            !dialog?.showModal ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
          dialog.showModal();
        }}
      >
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
      <dialog
        className="viewer"
        ref={viewer}
        aria-label={"Captura de " + project.name}
        onClose={() => {
          setOpen(false);
          setZoom(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="viewer-bar">
          <strong>{project.name}</strong>
          <button
            type="button"
            onClick={() => viewer.current?.close()}
            aria-label="Cerrar captura"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {open && (
          <div
            className="viewer-body"
            key={String(zoom)}
            tabIndex={zoom ? 0 : undefined}
            role="region"
            aria-label="Imagen de la aplicación"
          >
            <img
              src={file + ".webp"}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className={zoom ? "original" : undefined}
            />
          </div>
        )}
        <div className="viewer-controls">
          <span>{image.caption}</span>
          <button type="button" onClick={() => setZoom(!zoom)}>
            {zoom ? "Ajustar" : "Ver al 100 %"}
          </button>
        </div>
      </dialog>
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
            <p>{project.summary}</p>
            <p>
              <strong>Mi aporte. </strong>
              {project.highlight}
            </p>
            <code>{project.technologies.join(" · ")}</code>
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
function References({
  links,
  project,
}: {
  links: Project["sources"];
  project?: Project;
}) {
  return (
    <div className="sources">
      {project && <CodeLink project={project} />}
      {links.map(([label, url]) => (
        <a key={url} href={url}>
          {label}
          <ArrowUpRight />
        </a>
      ))}
    </div>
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
      <div className="reading">
        <p>{p.context}</p>
        <h2>Mi rol y alcance</h2>
        <p>{p.role}</p>
        {p.team && <p>{p.team}</p>}
      </div>
      <Capture project={p} large />
      <div className="reading">
        <h2>Mis contribuciones</h2>
        {p.contributions.map(({ title, detail, evidence }) => (
          <div className="contribution" key={title}>
            <h3>{title}</h3>
            <p>{detail}</p>
            <References links={evidence} />
          </div>
        ))}
        <h2>Decisiones técnicas</h2>
        <p>{p.decision}</p>
        <h2>El reto técnico</h2>
        <p>{p.challenge}</p>
        <h2>Arquitectura y tecnologías</h2>
        <Flow project={p} />
        <p>{p.architecture}</p>
        <code>{p.stack}</code>
        {p.result && (
          <>
            <h2>Resultados comprobables</h2>
            <p>{p.result}</p>
          </>
        )}
        <h2>Código y referencias</h2>
        <References links={p.sources} project={p} />
      </div>
      <a className="next" href={casePath(next)}>
        Siguiente caso · {next.name}
        <ArrowRight />
      </a>
    </article>
  );
}
