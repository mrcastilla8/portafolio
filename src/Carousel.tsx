import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, type Project } from "./content";

const Scene = lazy(() =>
  import("./ProjectCarousel3D").catch(() => ({ default: () => <></> })),
);
const accents = ["#92caff", "#ffb9d5", "#95e3c8", "#ffab87"];
const count = projects.length;
const wrap = (n: number) => ((n % count) + count) % count;
export type Motion = { target: number; x: number; y: number; wake: () => void };
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
type Card = (project: Project, scene: ReactNode) => ReactNode;
export function Carousel({ card }: { card: Card }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>({ target: 0, x: 0, y: 0, wake: () => {} });
  const position = useRef(0);
  const [turn, setTurn] = useState(0);
  const index = wrap(turn);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [visits, setVisits] = useState<number[]>([]);
  const [reward, setReward] = useState(false);
  const [tick, setTick] = useState(0);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    width: number;
  } | null>(null);
  const moved = useRef(false);
  const reduced = useRef(false);
  const timer = useRef(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let inside = false;
    function sync() {
      reduced.current = media.matches;
      const show = inside && !media.matches && !document.hidden;
      setVisible(show);
      if (show && "WebGL2RenderingContext" in window) setLoaded(true);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      sync();
    });
    observer.observe(root.current!);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    try {
      const stored = JSON.parse(sessionStorage.getItem("explorados") || "[]");
      if (Array.isArray(stored))
        setVisits(projects.map((_, i) => i).filter((i) => stored.includes(i)));
    } catch {
      /* La sesión puede estar bloqueada. */
    }
    const previous = history.state?.proyecto;
    if (Number.isInteger(previous) && projects[previous]) {
      position.current = previous;
      motion.current.target = previous;
      setTurn(previous);
    }
    setReady(true);
    return () => {
      observer.disconnect();
      clearTimeout(timer.current);
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  function visit(i: number) {
    if (visits.includes(i)) return;
    const next = [...visits, i];
    setVisits(next);
    try {
      sessionStorage.setItem("explorados", JSON.stringify(next));
    } catch {
      /* Solo memoria. */
    }
    if (next.length === count) {
      setReward(true);
      timer.current = window.setTimeout(() => setReward(false), 3000);
    }
  }
  function move(delta: number) {
    drag.current = null;
    root.current?.style.removeProperty("--pull");
    position.current += delta;
    const m = motion.current;
    m.target = position.current;
    m.x = m.y = 0;
    m.wake();
    const i = wrap(position.current);
    setTurn(position.current);
    if (delta) setTick((t) => t + 1);
    visit(i);
    history.replaceState({ ...history.state, proyecto: i }, "");
  }
  function choose(i: number) {
    const d = wrap(i - wrap(position.current));
    move(d > count / 2 ? d - count : d);
  }
  function reset() {
    const m = motion.current;
    m.target = position.current;
    m.x = m.y = 0;
    m.wake();
    root.current?.style.removeProperty("--pull");
    drag.current = null;
  }
  function pointer(e: PointerEvent<HTMLDivElement>) {
    const m = motion.current;
    const d = drag.current;
    if (d && d.id === e.pointerId) {
      const dx = e.clientX - d.x;
      if (!moved.current && Math.hypot(dx, e.clientY - d.y) < 7) return;
      if (!moved.current && Math.abs(dx) < Math.abs(e.clientY - d.y)) {
        moved.current = true;
        reset();
        return;
      }
      moved.current = true;
      if (!reduced.current) {
        m.target =
          position.current - Math.max(-1, Math.min(1, (dx / d.width) * 1.5));
        root.current?.style.setProperty("--pull", dx * 0.32 + "px");
        m.wake();
      }
    } else if (!d && e.pointerType === "mouse" && !reduced.current) {
      const frame = (e.target as Element).closest(".capture");
      if (!frame) {
        if (m.x || m.y) reset();
        return;
      }
      const b = frame.getBoundingClientRect();
      m.x = (e.clientX - b.left) / b.width - 0.5;
      m.y = (e.clientY - b.top) / b.height - 0.5;
      m.wake();
    }
  }
  const attach = useRef((node: HTMLCanvasElement | null) => {
    if (!node) return;
    if (
      node.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      })
    )
      setCanvas(node);
    else setFailed(true);
  });
  const display =
    loaded && !failed ? (
      <Boundary>
        <canvas ref={attach.current} hidden={!visible} aria-hidden="true" />
        {canvas && (
          <Suspense fallback={null}>
            <Scene
              canvas={canvas}
              motion={motion.current}
              visible={visible}
              fail={() => setFailed(true)}
            />
          </Suspense>
        )}
      </Boundary>
    ) : null;
  return (
    <div
      ref={root}
      className="collection"
      role="region"
      aria-roledescription="carrusel"
      aria-label="Proyectos destacados"
      style={{ "--accent": accents[index] } as React.CSSProperties}
      onKeyDown={(e) => {
        if (
          !ready ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          (e.target as Element).closest("dialog")
        )
          return;
        const keys: Record<string, number> = {
          ArrowLeft: -1,
          ArrowRight: 1,
          Home: -index,
          End: count - 1 - index,
        };
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault();
          move(keys[e.key]);
        }
      }}
      onDragStart={(e) => {
        if ((e.target as Element).closest(".capture")) e.preventDefault();
      }}
      onPointerDown={(e) => {
        moved.current = false;
        const frame = (e.target as Element).closest(".capture");
        if (!ready || !frame || !e.isPrimary || e.button !== 0) return;
        frame.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          width: frame.clientWidth,
        };
      }}
      onPointerMove={pointer}
      onPointerLeave={() => {
        if (!drag.current) reset();
      }}
      onPointerCancel={reset}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        reset();
        if (moved.current && Math.abs(dx) > Math.max(38, d.width * 0.16))
          move(dx < 0 ? 1 : -1);
      }}
      onClickCapture={(e) => {
        const a = (e.target as Element).closest("a");
        if (!a) return;
        if (moved.current && e.detail && a.matches(".photo")) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
          return;
        }
        visit(index);
      }}
    >
      {ready ? (
        <div className="deck-tools">
          <button aria-label="Proyecto anterior" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <code className="meter">
            <b key={tick} data-play={!!tick}>
              0{index + 1}
            </b>
            /04
          </code>
          <button aria-label="Proyecto siguiente" onClick={() => move(1)}>
            <ArrowRight />
          </button>
          <div className="pages">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                aria-label={
                  "Mostrar " +
                  p.name +
                  (visits.includes(i) ? ", explorado" : "")
                }
                aria-current={i === index ? "true" : undefined}
                onClick={() => choose(i)}
              >
                <span key={i === index ? tick : -1}>
                  {visits.includes(i) ? "✓" : i + 1}
                </span>
              </button>
            ))}
          </div>
          <span role="status" className="progress" data-reward={reward}>
            <span className="spoken">{projects[index].name}. </span>
            {reward
              ? "¡Exploraste los cuatro proyectos!"
              : visits.length + " de 4 explorados"}
          </span>
        </div>
      ) : (
        <div className="manual">
          {projects.map((p, i) => (
            <label key={p.slug}>
              <input
                type="radio"
                name="proyecto"
                defaultChecked={!i}
                aria-label={p.name}
              />
              {i + 1}
            </label>
          ))}
        </div>
      )}
      <div className="slides">
        {(ready ? [projects[index]] : projects).map((p, i) => (
          <article key={i}>
            {card(
              p,
              <>
                {display}
                {tick > 0 && <span aria-hidden key={tick} className="flash" />}
              </>,
            )}
          </article>
        ))}
        {tick > 0 && (
          <span className="spark" aria-hidden key={"spark" + tick}>
            ✦ <i>✧</i> ✦
          </span>
        )}
      </div>
    </div>
  );
}
