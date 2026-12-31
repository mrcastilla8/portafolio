import { Sculpture } from "./Sculpture";
import { DataEvidence } from "./DataStory";
import Guide from "./Guide";
import { useStage, type Motion } from "./useStage";
import { Carousel } from "./Carousel";
import { TechnologyList } from "./TechnologyList";
import { Fragment, useRef, useState } from "react";
import {
  X,
  ArrowLeft,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
} from "lucide-react";
import { casePath, projects, type Project } from "./content";

function Capture({
  project,
  large = false,
  motion,
  tick,
}: {
  project: Project;
  large?: boolean;
  motion?: Motion;
  tick?: number;
}) {
  const stage = useStage(project, motion);
  const { slug, image } = project;
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [current, setCurrent] = useState(project);
  const start = useRef<[number, number] | null>(null);
  const index = projects.indexOf(current);
  function step(delta: number) {
    setDirection(delta);
    setZoom(false);
    setCurrent(projects[(index + delta + projects.length) % projects.length]);
  }
  const file = "/proyectos/" + slug;
  function original() {
    if (!viewer.current?.showModal) {
      window.open(file + ".webp", "_blank", "noopener");
      return;
    }
    setDirection(0);
    setCurrent(project);
    setOpen(true);
    viewer.current.showModal();
  }
  const actions = (stage.inspect || !stage.live) && !stage.mode && (
    <div className="stage-actions">
      {stage.inspect && (
        <button onClick={original}>Ver captura original</button>
      )}
      {stage.toggle}
    </div>
  );
  return (
    <figure
      className="exhibit"
      data-mode={stage.mode}
      data-inspect={stage.inspect}
      data-live={stage.live}
    >
      {large && (
        <h2 id="arquitectura" data-entrance="title">
          Explorador técnico
        </h2>
      )}
      {stage.perspectives}
      <div className="stage" ref={stage.frame}>
        {!large && <Sculpture project={project} preview />}
        <a
          className="photo"
          ref={stage.opener}
          inert={!!stage.mode}
          aria-label={stage.inspect ? "Volver a la vista general" : undefined}
          aria-expanded={stage.live ? stage.inspect : undefined}
          href={file + ".webp"}
          target="_blank"
          rel="noopener"
          aria-haspopup={stage.live ? undefined : "dialog"}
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
            if (stage.live) {
              if (!stage.inspect) stage.inspectView(true);
              else if (!event.detail || !stage.rotated.current)
                stage.inspectView(false);
            } else original();
          }}
        >
          <span
            className="capture"
            {...stage.gesture}
            style={{ "--shot": "foto-" + slug } as React.CSSProperties}
          >
            <img
              src={file + ".webp"}
              srcSet={
                file + "-800.webp 800w, " + file + ".webp " + image.width + "w"
              }
              sizes={
                large
                  ? "(max-width: 1120px) 90vw, 1000px"
                  : "(max-width: 960px) 90vw, 780px"
              }
              loading={large ? "eager" : "lazy"}
              decoding="async"
              width={image.width}
              height={image.height}
              alt={image.alt}
            />
            {stage.layer}
            {!!tick && <span key={tick} aria-hidden className="flash" />}
          </span>
          <span className="legend">
            {image.caption}
            {!stage.inspect && (
              <span className="enlarge">
                <Maximize2 aria-hidden="true" />
                Ampliar
              </span>
            )}
          </span>
        </a>
        {large && (
          <div hidden={stage.enhanced && !stage.mode} className="map-holder">
            <Architecture
              project={project}
              select={stage.setNode}
              mode={stage.mode}
            />
          </div>
        )}
      </div>
      {!stage.inspect && actions}
      {large && (!stage.enhanced || stage.mode === 2) && (
        <details className="reading evidence-detail">
          <summary>Detalle y evidencias por área</summary>
          {project.contributions.map(({ title, detail, evidence }) => (
            <div className="contribution" key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
              <References links={evidence} />
            </div>
          ))}
        </details>
      )}
      {stage.spots}
      {stage.controls}
      {stage.inspect && actions}
      <dialog
        className="viewer"
        ref={viewer}
        onKeyDown={(e) => {
          if (
            zoom &&
            e.target instanceof HTMLElement &&
            e.target.closest(".viewer-body")
          )
            return;
          if (!e.altKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        aria-label={"Captura de " + current.name}
        onClose={() => {
          setOpen(false);
          setZoom(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="viewer-bar">
          <strong>{current.name}</strong>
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
            data-direction={direction}
            key={current.slug + zoom}
            onTouchStart={({ touches: t }) => {
              start.current =
                !zoom && t.length === 1 ? [t[0].clientX, t[0].clientY] : null;
            }}
            onTouchEnd={({ changedTouches }) => {
              const point = changedTouches[0];
              if (!start.current || zoom) return;
              const dx = point.clientX - start.current[0];
              if (
                Math.abs(dx) >
                Math.max(55, 2 * Math.abs(point.clientY - start.current[1]))
              )
                step(dx < 0 ? 1 : -1);
              start.current = null;
            }}
            tabIndex={zoom ? 0 : undefined}
            role="region"
            aria-label="Imagen de la aplicación"
          >
            <img
              src={"/proyectos/" + current.slug + ".webp"}
              alt={current.image.alt}
              width={current.image.width}
              height={current.image.height}
              className={zoom ? "original" : undefined}
            />
          </div>
        )}
        <div className="viewer-controls">
          <span role="status">
            {index + 1} de {projects.length} · {current.name} ·{" "}
            {current.image.caption}
          </span>
          <button aria-label="Anterior" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Siguiente" onClick={() => step(1)}>
            <ArrowRight />
          </button>
          <button
            type="button"
            onClick={() => {
              setDirection(0);
              setZoom(!zoom);
            }}
          >
            {zoom ? "Ajustar" : "Ver al 100 %"}
          </button>
        </div>
      </dialog>
    </figure>
  );
}
function Architecture({
  project,
  select,
  mode,
}: {
  mode: number;
  project: Project;
  select: (index: number) => void;
}) {
  const [pulse, setPulse] = useState("");
  const tiers = project.diagram.map((row) =>
    Array.isArray(row) ? row : [row],
  );
  const proofs = new Map(
    project.contributions.flatMap((item) => item.evidence),
  );
  return (
    <div
      className="blueprint"
      style={{
        gridTemplateRows: "auto auto " + "28px auto ".repeat(tiers.length - 1),
      }}
      role="radiogroup"
      aria-label={"Arquitectura de " + project.name}
    >
      <div className="map-hint">
        {mode === 2
          ? "Selecciona un componente para consultar mi trabajo y su evidencia."
          : "Selecciona un componente para seguir el recorrido de los datos."}
      </div>
      {tiers.map((row, i) => {
        const next = tiers[i + 1];
        const paths =
          row.length === 2
            ? ["M25 0V12H50", "M50 12V28", "M75 0V12H50"]
            : next?.length === 2
              ? ["M50 12H25V28", "M50 0V12", "M50 12H75V28"]
              : ["M50 0V28"];
        return (
          <Fragment key={row[0].name}>
            <div className="tier">
              {row.map((node, j) => {
                const id = "pieza-" + i + "-" + j;
                return (
                  <div className="unit" key={node.name}>
                    <label
                      className="piece"
                      style={{
                        gridRow: i * 2 + 2,
                        gridColumn: row.length === 2 ? String(j + 1) : "1 / 3",
                      }}
                    >
                      <input
                        type="radio"
                        name="arquitectura"
                        onChange={() => {
                          setPulse(id);
                          select(project.diagram.flat().indexOf(node));
                        }}
                        defaultChecked={i === 0 && j === 0}
                        aria-describedby={id}
                      />
                      <span
                        className="model-slot"
                        data-model={node.model}
                        aria-hidden="true"
                      >
                        <img
                          alt=""
                          width="58"
                          height="58"
                          src={"/diagramas/" + node.model + ".webp"}
                        />
                      </span>
                      <span>
                        {node.name}
                        <small>{node.tech}</small>
                      </span>
                    </label>
                    <div className="explanation">
                      <h3>{node.name}</h3>
                      <div id={id}>
                        {mode !== 2 && <p>{node.connection}</p>}
                        {mode !== 1 && <p>{node.work}</p>}
                      </div>
                      {mode !== 1 && (
                        <a href={proofs.get(node.proof)}>
                          {node.proof}
                          <ArrowUpRight aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {next && (
              <div
                className="wires"
                aria-hidden="true"
                style={{ gridRow: i * 2 + 3 }}
              >
                <svg
                  key={pulse}
                  data-pulse={!!pulse}
                  viewBox="0 0 100 28"
                  preserveAspectRatio="none"
                >
                  {paths.map((path) => (
                    <path
                      key={path}
                      d={path}
                      pathLength="100"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
                {next.map((item) => (
                  <span key={item.name} />
                ))}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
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
      <div className="project-heading">
        <h2 data-entrance="title">Proyectos destacados</h2>
        <a className="proof" href="#todos-los-casos">
          Ir a todos los casos <ArrowDown aria-hidden="true" />
        </a>
      </div>
      <Carousel
        card={(project, motion, tick) => (
          <>
            <Capture project={project} motion={motion} tick={tick} />
            <div className="editorial">
              <Fragment key={project.slug}>
                <small>{project.category}</small>
                <h3>{project.name}</h3>
                <TechnologyList names={project.technologies} />
                <p>{project.summary}</p>
                <p>
                  <strong>Mi aporte. </strong>
                  {project.highlight}
                </p>
              </Fragment>
              <div className="actions">
                <a
                  className="btn"
                  href={casePath(project)}
                  aria-label={"Explorar proyecto de " + project.name}
                >
                  Explorar proyecto <ArrowRight />
                </a>
                <CodeLink project={project} />
              </div>
            </div>
          </>
        )}
      />
    </section>
  );
}
const caseGroups = [
  { title: "Desarrollo web", slugs: ["productos-ofertas", "marketing-crm"] },
  { title: "Ingeniería de datos e integración", slugs: ["sgpi"] },
  { title: "BI y análisis de datos", slugs: ["bi-olist", "hm-fashion"] },
  { title: "IA aplicada", slugs: ["live-whisper"] },
];

export function ProjectIndex() {
  return (
    <section id="todos-los-casos" tabIndex={-1} aria-labelledby="titulo-casos">
      <h2 id="titulo-casos">Todos los casos</h2>
      <div role="navigation" className="case-groups" aria-label="Casos por área">
        {caseGroups.map(({ title, slugs }) => (
          <div className="case-group" key={title}>
            <h3>{title}</h3>
            <ul className="case-links">
              {projects.filter((project) => slugs.includes(project.slug)).map((project) => (
                <li key={project.slug}>
                  <a href={casePath(project)}>
                    <span className="case-link-name">{project.name}</span>
                    <span className="case-link-area">{project.area}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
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
  function remember(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    try {
      sessionStorage.setItem("regresar-proyecto", p.slug);
    } catch {
      /* El enlace nativo sigue disponible. */
    }
  }
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article className="study">
      <a className="back" href="/#proyectos" onClick={remember}>
        <ArrowLeft /> Todos los proyectos
      </a>
      <small>
        Estudio 0{projects.indexOf(p) + 1} · {p.category}
      </small>
      <h1>
        {p.name.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span>{word}</span>
          </Fragment>
        ))}
      </h1>
      <p className="lead" data-entrance="copy">
        {p.problem} {p.solution}
      </p>
      <div className="case-summary">
        <div>
          <h2>Mi rol</h2>
          <p>{p.role}</p>
          {p.team && <p>{p.team}</p>}
        </div>
        <div>
          <h2>Mi aporte</h2>
          <p>{p.highlight}</p>
          <a className="proof" href={p.contributions[0].evidence[0][1]}>
            {p.contributions[0].evidence[0][0]}
            <ArrowUpRight aria-hidden />
          </a>
        </div>
        {p.result && (
          <div>
            <h2>Resultados comprobables</h2>
            <p>{p.result}</p>
          </div>
        )}
      </div>
      <Sculpture project={p} />
      <section
        className="study-technologies"
        data-entrance="technology"
        aria-labelledby="tecnologias"
      >
        <h2 id="tecnologias" data-entrance="title">
          Tecnologías y herramientas
        </h2>
        <TechnologyList names={p.stack.split(" · ")} labelledBy="tecnologias" />
      </section>
      <div className="case-cover" data-entrance="cover">
        <div>
          <a className="btn" href="#demostracion">
            Ver el recorrido <ArrowRight />
          </a>
        </div>
        <img
          width={p.image.width}
          height={p.image.height}
          src={"/proyectos/" + p.slug + "-800.webp"}
          alt=""
        />
      </div>
      <div className="reading" data-entrance="block">
        <small>El problema</small>
        <h2>Contexto</h2>
        <p>{p.context}</p>
      </div>
      <Guide project={p} />
      <DataEvidence slug={p.slug} />
      <Capture project={p} large />
      <div className="reading engineering">
        <small>Ingeniería</small>
        <h2 data-entrance="title">Decisiones técnicas</h2>
        <p>{p.decision}</p>
        <h2 data-entrance="title">El reto técnico</h2>
        <p>{p.challenge}</p>
        <h2 data-entrance="title">Tecnologías y recorrido de datos</h2>
        <p>{p.architecture}</p>
        <code>{p.stack}</code>

        <h2 data-entrance="title">Código y referencias</h2>
        <References links={p.sources} project={p} />
      </div>
      <a className="next" href={casePath(next)} data-entrance="copy">
        <span>
          <small>Siguiente caso</small>
          {next.name}
        </span>
        <ArrowRight />
      </a>
      <a className="proof" href="/#proyectos" onClick={remember}>
        Volver a proyectos <ArrowLeft aria-hidden />
      </a>
    </article>
  );
}
