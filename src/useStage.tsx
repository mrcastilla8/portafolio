import {
  Component,
  type ReactNode,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  X,
} from "lucide-react";
import type { Project } from "./content";

class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const Scene = lazy(() => import("./ProjectCarousel3D"));
export const createMotion = () => ({
  target: 0,
  x: 0,
  y: 0,
  inspect: false,
  zoom: 1,
  mode: 0,
  node: 0,
  focusX: 0,
  focusY: 0,
  wake: () => {},
});
export type Motion = ReturnType<typeof createMotion>;
const regions: Record<string, [string, number, number, string][]> = {
  "bi-olist": [
    [
      "Filtros",
      0.07,
      0.63,
      "La fecha de compra y el estado delimitan los pedidos del resumen.",
    ],
    [
      "Ventas",
      0.42,
      0.43,
      "La línea muestra el importe mensual de productos entregados en reales brasileños.",
    ],
    [
      "Demoras",
      0.37,
      0.78,
      "Las barras comparan pedidos totales y entregas con demora.",
    ],
  ],
  "hm-fashion": [
    [
      "Cesta",
      0.14,
      0.76,
      "La consulta exige que las dos categorías seleccionadas estén en el antecedente.",
    ],
    [
      "Métricas",
      0.59,
      0.54,
      "La confianza se calcula entre cestas elegibles. El soporte considera todas las cestas.",
    ],
    [
      "Reglas",
      0.65,
      0.83,
      "Cada fila propone un resultado distinto para la misma cesta. Los valores son de prueba.",
    ],
  ],
  "live-whisper": [
    [
      "Proceso",
      0.24,
      0.15,
      "El selector identifica la aplicación de origen del audio.",
    ],
    ["Idiomas", 0.49, 0.23, "Las columnas separan español e inglés."],
    [
      "Historial",
      0.52,
      0.57,
      "Los segmentos muestran intervalos de tiempo y texto en ambos idiomas.",
    ],
  ],
  "marketing-crm": [
    [
      "Filtros",
      0.38,
      0.23,
      "La búsqueda y las etiquetas permiten acotar las llamadas.",
    ],
    [
      "Resultados",
      0.52,
      0.53,
      "Cada fila identifica el resultado de la llamada.",
    ],
    [
      "Estado",
      0.78,
      0.47,
      "La columna distingue grabaciones completadas y en proceso.",
    ],
  ],
  sgpi: [
    ["Búsqueda", 0.36, 0.28, "La consulta visible busca la palabra «agua»."],
    ["Periodo", 0.24, 0.43, "El filtro lateral delimita un intervalo de años."],
    [
      "Coincidencias",
      0.58,
      0.65,
      "Los resultados distinguen proyectos, investigadores y artículos.",
    ],
  ],
  "productos-ofertas": [
    [
      "Catálogo",
      0.47,
      0.34,
      "La barra permite buscar por nombre, SKU o descripción.",
    ],
    [
      "SKU base",
      0.46,
      0.72,
      "La segunda columna identifica cada producto con su código.",
    ],
    [
      "Estado",
      0.84,
      0.74,
      "La tabla distingue preparación y estado comercial.",
    ],
  ],
};
export function useStage(project: Project, shared?: Motion) {
  const local = useRef(createMotion());
  const m = shared ?? local.current;
  const solo = !shared;
  const frame = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const [portraitActive, setPortraitActive] = useState(false);
  const [pendant, setPendant] = useState<HTMLElement | null>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const [usable, setUsable] = useState(false);
  const [failed, setFailed] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [mode, setMode] = useState(0);
  const [inspect, setInspect] = useState(false);
  const [region, setRegion] = useState(-1);
  const [zoom, setZoom] = useState(1);
  const [node, setNode] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const rotated = useRef(false);
  const drag = useRef<[number, number, number, number] | null>(null);
  const points = regions[project.slug];
  function orient(x = 0, y = 0, z = 1, i = -1) {
    m.x = Math.max(-1, Math.min(1, x));
    m.y = Math.max(-1, Math.min(1, y));
    m.zoom = Math.max(1, Math.min(2.2, Math.round(z * 10) / 10));
    setZoom(m.zoom);
    setRegion(i);
    m.focusX = i < 0 ? 0 : points[i][1] - 0.5;
    m.focusY = i < 0 ? 0 : points[i][2] - 0.5;
    m.wake();
  }
  function inspectView(next: boolean) {
    m.inspect = next;
    setInspect(next);
    orient();
    if (!next) opener.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    setEnhanced(true);
    const art = document.documentElement.dataset.esculturas
      ? solo
        ? document.querySelector<HTMLElement>(".study .art")
        : frame.current?.querySelector<HTMLElement>(".art")
      : null;
    let artVisible = false;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let inside = false;
    let portraitVisible = false;
    let stageRatio = 0;
    const portrait = solo
      ? null
      : document.querySelector<HTMLElement>(".pendant");
    const photo = solo
      ? null
      : document.querySelector<HTMLElement>(".profile-photo");
    let photoVisible = false;
    function sync() {
      const allowed = !media.matches && "WebGL2RenderingContext" in window;
      setUsable(allowed);
      // Conservar el colgante mientras apenas asoma el carrusel.
      const reserveForPortrait =
        portraitVisible && navigator.maxTouchPoints > 0 && stageRatio < 0.2;
      const showArt =
        !!art &&
        artVisible &&
        !(solo && inside && stageRatio >= 0.35) &&
        allowed &&
        !document.hidden;
      const show =
        !showArt &&
        inside &&
        !reserveForPortrait &&
        allowed &&
        !document.hidden;
      setVisible(show);
      const showPortrait =
        !show &&
        (portraitVisible || photoVisible) &&
        allowed &&
        !document.hidden;
      setPortraitActive(showPortrait || showArt);
      if (showArt) {
        setPendant(art);
        return;
      }
      // Conservar la escena en reposo al ocultar la pestaña o salir de ambas zonas.
      if (show || showPortrait)
        setPendant(showPortrait ? (portraitVisible ? portrait : photo) : null);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === art) artVisible = entry.isIntersecting;
          else if (entry.target === photo)
            photoVisible = entry.intersectionRatio >= 0.35;
          else if (entry.target === portrait)
            portraitVisible = entry.isIntersecting;
          else {
            inside = entry.isIntersecting;
            stageRatio = entry.intersectionRatio;
          }
        }
        sync();
      },
      { threshold: [0, 0.2, 0.35] },
    );
    observer.observe(frame.current!);
    if (art) observer.observe(art);
    if (portrait) observer.observe(portrait);
    if (photo) observer.observe(photo);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    function anchor() {
      if (solo && location.hash === "#arquitectura") setMode(1);
    }
    anchor();
    window.addEventListener("hashchange", anchor);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("hashchange", anchor);
    };
  }, [solo, project.slug]);
  useEffect(() => {
    if (solo) return;
    const photo = document.querySelector<HTMLElement>(".profile-photo");
    if (photo && (failed || !("WebGL2RenderingContext" in window)))
      photo.dataset.lit = "true";
  }, [failed, solo]);
  const live = usable && enabled && active && !failed;
  useEffect(() => {
    m.mode = mode;
    m.node = node;
    m.wake();
  }, [m, mode, node]);
  useEffect(() => {
    if (m.inspect && !live && document.activeElement === document.body)
      opener.current?.focus({ preventScroll: true });
    drag.current = null;
    m.inspect = false;
    m.x = m.y = m.focusX = m.focusY = 0;
    m.zoom = 1;
    setInspect(false);
    setZoom(1);
    setRegion(-1);
    m.wake();
  }, [project, m, live, mode]);
  useEffect(() => {
    if (!inspect) return;
    if (!frame.current?.parentElement?.querySelector(".spots :focus"))
      close.current?.focus({ preventScroll: true });
    frame.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        m.inspect = false;
        m.x = m.y = m.focusX = m.focusY = 0;
        m.zoom = 1;
        m.wake();
        setInspect(false);
        setZoom(1);
        setRegion(-1);
        opener.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [inspect, m]);
  // Un único lienzo se desplaza entre los contenedores sin perder el contexto.
  useEffect(() => {
    if (failed || canvas || (!visible && !portraitActive)) return;
    const el = document.createElement("canvas");
    el.setAttribute("aria-hidden", "true");
    if (
      el.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      })
    )
      setCanvas(el);
    else setFailed(true);
  }, [visible, portraitActive, failed, canvas]);
  useLayoutEffect(() => {
    if (!canvas || failed) return;
    const host = pendant ?? slot.current;
    if (!host) return;
    delete canvas.dataset.ready;
    host.appendChild(canvas);
    return () => canvas.remove();
  }, [canvas, pendant, failed]);
  useLayoutEffect(() => {
    if (canvas) canvas.hidden = !portraitActive && (!visible || !enabled);
  }, [canvas, portraitActive, visible, enabled]);
  const layer = !failed && (
    <>
      <span ref={slot} className="stage-slot" aria-hidden="true" />
      {canvas && (
        <Boundary fail={() => setFailed(true)}>
          <Suspense fallback={null}>
            <Scene
              canvas={canvas}
              portrait={pendant}
              artSlug={
                pendant?.classList.contains("art") ? project.slug : undefined
              }
              motion={m}
              visible={visible && enabled}
              solo={solo ? project : undefined}
              ready={() => setActive(true)}
              fail={() => setFailed(true)}
            />
          </Suspense>
        </Boundary>
      )}
    </>
  );
  const perspectives = solo && enhanced && (
    <div className="perspectives">
      {["Interfaz", "Arquitectura", "Mi contribución"].map((name, i) => (
        <button
          key={name}
          id={i === 1 ? "vista-arquitectura" : undefined}
          aria-pressed={mode === i}
          onClick={(event) => {
            setMode(i);
            event.currentTarget.parentElement?.scrollIntoView({
              block: "start",
              behavior: "instant",
            });
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
  const controls = inspect && live && (
    <div className="inspect-controls">
      <button ref={close} onClick={() => inspectView(false)}>
        <X />
        Cerrar inspección
      </button>
      <button
        aria-label="Alejar"
        disabled={zoom <= 1}
        onClick={() => orient(m.x, m.y, zoom - 0.3, region)}
      >
        <ZoomOut />
      </button>
      <output>{Math.round(zoom * 100)} %</output>
      <button
        aria-label="Acercar"
        disabled={zoom >= 2.2}
        onClick={() => orient(m.x, m.y, zoom + 0.3, region)}
      >
        <ZoomIn />
      </button>
      <button
        aria-label="Girar a la izquierda"
        onClick={() => orient(m.x - 0.4, m.y, zoom, region)}
      >
        <ArrowLeft />
      </button>
      <button
        aria-label="Girar a la derecha"
        onClick={() => orient(m.x + 0.4, m.y, zoom, region)}
      >
        <ArrowRight />
      </button>
      <button
        aria-label="Inclinar hacia arriba"
        onClick={() => orient(m.x, m.y - 0.4, zoom, region)}
      >
        <ArrowUp />
      </button>
      <button
        aria-label="Inclinar hacia abajo"
        onClick={() => orient(m.x, m.y + 0.4, zoom, region)}
      >
        <ArrowDown />
      </button>
      <button onClick={() => orient()}>
        <RotateCcw />
        Restablecer vista
      </button>
    </div>
  );
  const spots =
    solo && enhanced && !mode ? (
      <div className="spots">
        {points.map(([name], i) => (
          <button
            key={name}
            aria-pressed={i === region}
            onClick={() => {
              if (live && !inspect) {
                m.inspect = true;
                setInspect(true);
              }
              orient(0, 0, 1.8, i);
              if (live && inspect)
                frame.current?.scrollIntoView({
                  block: "start",
                  behavior: "smooth",
                });
            }}
          >
            {i + 1} · {name}
          </button>
        ))}
        <span role="status">
          {points[region]?.[3] ??
            "Selecciona una zona de la imagen para conocer su función."}
        </span>
      </div>
    ) : null;
  const toggle = active && usable && !failed && (
    <button className="switch3d" onClick={() => setEnabled(!enabled)}>
      {enabled ? "Usar 2D" : "Activar 3D"}
    </button>
  );
  const gesture = {
    onPointerDown(e: PointerEvent) {
      rotated.current = false;
      if (!inspect || !e.isPrimary) return;
      drag.current = [e.clientX, e.clientY, m.x, m.y];
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent) {
      if (!inspect || !drag.current) return;
      const [x, y, a, b] = drag.current;
      if (Math.hypot(e.clientX - x, e.clientY - y) > 5) rotated.current = true;
      m.x = Math.max(-1, Math.min(1, a + (e.clientX - x) / 210));
      m.y = Math.max(-1, Math.min(1, b + (e.clientY - y) / 180));
      m.wake();
    },
    onPointerUp() {
      drag.current = null;
    },
    onPointerCancel() {
      drag.current = null;
    },
  };
  return {
    frame,
    opener,
    layer,
    controls,
    toggle,
    spots,
    perspectives,
    gesture,
    mode,
    live,
    inspect,
    inspectView,
    rotated,
    enhanced,
    setNode,
  };
}
