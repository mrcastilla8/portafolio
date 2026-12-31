import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { casePath, type Project } from "./content";

const areas: Record<string, [string, number][]> = {
  "live-whisper": [
    ["Captura", 0],
    ["Procesamiento", 1],
    ["Subtítulos", 2],
  ],
  "marketing-crm": [
    ["Cola", 1],
    ["Llamada", 2],
    ["Seguimiento", 3],
  ],
  sgpi: [
    ["Fuentes", 2],
    ["Proyectos", 3],
    ["Buscador", 4],
  ],
  "productos-ofertas": [
    ["Catálogo", 0],
    ["Carga masiva", 1],
    ["Combo", 2],
  ],
  "bi-olist": [
    ["Datos", 0],
    ["Transformación", 4],
    ["Informe", 2],
  ],
  "hm-fashion": [
    ["Segmentación", 0],
    ["Asociación", 3],
    ["Pronóstico", 2],
    ["Similitud", 4],
  ],
};
export function Sculpture({
  project,
  preview = false,
  beforeContribution,
}: {
  project: Project;
  preview?: boolean;
  beforeContribution?: ReactNode;
}) {
  const { slug } = project,
    items = areas[slug];
  const ref = useRef<HTMLDivElement>(null);
  const [choice, select] = useState(-1),
    [paused, pause] = useState(false),
    [angle, rotate] = useState(0),
    [active, enable] = useState(false);
  const start = useRef<[number, number, number] | null>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!document.documentElement.dataset.esculturas) return;
    enable(true);
    if (preview && location.hash === "#proyectos" && history.state?.pausa)
      el.closest("a")?.focus({ preventScroll: true });
    function pick(e: Event) {
      select((e as CustomEvent<number>).detail);
    }
    el.addEventListener("piece", pick);
    return () => el.removeEventListener("piece", pick);
  }, [preview, slug]);

  const entry = project.contributions[items[Math.max(choice, 0)][1]];
  function reset() {
    select(-1);
    rotate(0);
  }
  const art = (
    <div
      ref={ref}
      className={"art" + (preview && active ? " capture" : "")}
      data-paused={paused}
      data-choice={choice}
      data-angle={angle}
      style={{ viewTransitionName: "obra-" + slug } as CSSProperties}
      onPointerDown={(e) => {
        if (preview || !e.isPrimary || e.button !== 0) return;
        start.current = [e.clientX, e.clientY, angle];
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!start.current || !e.isPrimary) return;
        const dx = e.clientX - start.current[0];
        if (Math.abs(dx) > 5) rotate(start.current[2] + dx * 0.012);
      }}
      onPointerCancel={() => (start.current = null)}
      onPointerUp={(e) => {
        const d = start.current;
        start.current = null;
        if (!d || Math.hypot(d[0] - e.clientX, d[1] - e.clientY) > 6) return;
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.dispatchEvent(
          new CustomEvent("pick", {
            detail: [
              ((e.clientX - b.left) / b.width) * 2 - 1,
              1 - ((e.clientY - b.top) / b.height) * 2,
            ],
          }),
        );
      }}
    >
      {active &&
        ["claro", "oscuro"].map((theme) => (
          <img
            key={slug + theme}
            data-theme={theme}
            src={
              "/esculturas/" +
              slug +
              (slug === "productos-ofertas" && choice >= 0 && choice < 2
                ? "-separados"
                : "") +
              "-" +
              theme +
              ".webp"
            }
            alt=""
            width="960"
            height="600"
            loading="lazy"
          />
        ))}
    </div>
  );
  return (
    <>
      <div
        className={"sculpture " + (preview ? "preview" : "detail")}
        onKeyDown={(e) => {
          if (e.key === "Escape") reset();
        }}
      >
        {preview ? (
          <a
            href={casePath(project)}
            className={active ? "photo" : undefined}
            aria-label={"Abrir " + project.name}
          >
            {art}
          </a>
        ) : (
          art
        )}
        <div
          className="art-tools"
          role="group"
          aria-label={
            preview
              ? "Movimiento de la escultura"
              : "Escultura. Usa las flechas izquierda y derecha para girar."
          }
          onKeyDown={(e) => {
            if (preview || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
              return;
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const step = e.key === "ArrowLeft" ? -0.35 : 0.35;
            rotate((value) => value + step);
          }}
        >
          <button onClick={() => pause(!paused)}>
            {paused ? "Reanudar" : "Pausar movimiento"}
          </button>
          {!preview && <button onClick={reset}>Restablecer</button>}
        </div>
      </div>
      {beforeContribution}
      {!preview && (
        <div
          className="art-info"
          onKeyDown={(e) => {
            if (e.key === "Escape") reset();
          }}
        >
          <small>Mi aporte</small>
          {active && (
            <div className="art-areas">
              {items.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={choice === i}
                  onClick={() => select(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div aria-live="polite">
            <h2>{choice < 0 ? "Vista general" : entry.title}</h2>
            <p>{choice < 0 ? project.highlight : entry.detail}</p>
            {choice >= 0 &&
              entry.evidence.map(([title, url]) => (
                <a key={url} href={url}>
                  {title} ↗
                </a>
              ))}
          </div>
          <a
            href="#arquitectura"
            onClick={() => {
              const tab = document.getElementById("vista-arquitectura");
              tab?.click();
              tab?.focus({ preventScroll: true });
            }}
          >
            Ver diagrama de arquitectura ↓
          </a>
          {slug === "productos-ofertas" && (
            <p>
              Las fichas ilustran el ahorro del combo. No representan precios
              reales.
            </p>
          )}
        </div>
      )}
    </>
  );
}
