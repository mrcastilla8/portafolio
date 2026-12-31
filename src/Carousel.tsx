import { projectAt } from "./timeline";
import { createMotion, type Motion } from "./useStage";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { casePath, projects, type Project } from "./content";

const accents = [
  "#92caff",
  "#ffb9d5",
  "#95e3c8",
  "#ffab87",
  "#f8d446",
  "#e8d1b5",
];
const count = projects.length;
const wrap = (n: number) => ((n % count) + count) % count;

type Card = (
  project: Project,
  motion: Motion,
  tick: number,
  controls: ReactNode,
  selectors: ReactNode,
) => ReactNode;
export function Carousel({ card }: { card: Card }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>(createMotion());
  const position = useRef(0);
  const [turn, setTurn] = useState(0);
  const index = wrap(turn);
  const [pinned, setPinned] = useState(false);
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);
  const travel = useRef(0);
  const [ready, setReady] = useState(false);
  const [visits, setVisits] = useState<number[]>([]);
  const [reward, setReward] = useState(false);
  const [tick, setTick] = useState(0);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    width: number;
    time: number;
  } | null>(null);
  const moved = useRef(false);
  const reduced = useRef(false);
  const timer = useRef(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      reduced.current = media.matches;
    }
    sync();
    media.addEventListener("change", sync);
    try {
      const stored = JSON.parse(sessionStorage.getItem("explorados") || "[]");
      if (Array.isArray(stored))
        setVisits(projects.map((_, i) => i).filter((i) => stored.includes(i)));
    } catch {
      /* La sesión puede estar bloqueada. */
    }
    try {
      const slug = sessionStorage.getItem("regresar-proyecto");
      sessionStorage.removeItem("regresar-proyecto");
      const restored = projects.findIndex((p) => p.slug === slug);
      if (location.hash === "#proyectos" && restored >= 0)
        history.replaceState(
          { ...history.state, proyecto: restored, pausa: true },
          "",
        );
    } catch {
      /* Continuar con la selección del historial. */
    }
    const previous = history.state?.proyecto;
    if (Number.isInteger(previous) && projects[previous]) {
      position.current = previous;
      motion.current.target = previous;
      setTurn(previous);
      pause.current = !!history.state?.pausa;
      setPaused(pause.current);
    }
    setReady(true);
    return () => {
      clearTimeout(timer.current);
      media.removeEventListener("change", sync);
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
  function move(delta: number, manual = true) {
    if (manual && travel.current && !pause.current) {
      pause.current = true;
      setPaused(true);
      const track = root.current!.closest<HTMLElement>(".scene")!;
      const offset = 85 - track.getBoundingClientRect().top;
      track.toggleAttribute("data-paused", true);
      if (offset > 0 && offset <= travel.current + 1)
        window.scrollBy({ top: -offset, behavior: "instant" });
    }
    motion.current.inspect = false;
    drag.current = null;
    root.current?.style.removeProperty("--pull");
    position.current += delta;
    const m = motion.current;
    m.target = position.current;
    m.x = m.y = 0;
    m.wake();
    const i = wrap(position.current);
    setTurn(position.current);
    if (delta && manual) setTick((t) => t + 1);
    if (manual) visit(i);
    history.replaceState(
      { ...history.state, proyecto: i, pausa: pause.current },
      "",
    );
  }
  const follow = useEffectEvent((progress: number, span: number) => {
    if (!!span !== !!travel.current) setPinned(!!span);
    travel.current = span;
    if (
      !span ||
      pause.current ||
      motion.current.inspect ||
      drag.current ||
      root.current?.querySelector("dialog[open]")
    )
      return;
    const i = wrap(position.current);
    const next = projectAt(progress, count, i);
    if (next !== i) move(next - i, false);
  });
  useEffect(() => {
    const track = root.current!.closest<HTMLElement>(".scene")!;
    track.toggleAttribute("data-paused", pause.current);
    function onProgress(event: Event) {
      const { progress, span } = (
        event as CustomEvent<{ progress: number; span: number }>
      ).detail;
      follow(progress, span);
    }
    track.addEventListener("scene-progress", onProgress);
    return () => track.removeEventListener("scene-progress", onProgress);
  }, []);
  function resume() {
    const track = root.current!.closest<HTMLElement>(".scene")!;
    track.removeAttribute("data-paused");
    const offset =
      track.getBoundingClientRect().top -
      85 +
      (travel.current * (index + 0.5)) / count;
    window.scrollBy({ top: offset, behavior: "instant" });
    pause.current = false;
    setPaused(false);
    history.replaceState(
      { ...history.state, proyecto: index, pausa: false },
      "",
    );
    root
      .current!.querySelector<HTMLButtonElement>("[aria-current=true]")
      ?.focus({ preventScroll: true });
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
    if (m.inspect) return;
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
  const controls = ready && (
    <div className="deck-tools">
      <button aria-label="Proyecto anterior" onClick={() => move(-1)}>
        <ArrowLeft />
      </button>
      <code className="meter spoken" aria-hidden="true">
        <b key={tick} data-play={!!tick}>
          0{index + 1}
        </b>
        /{String(projects.length).padStart(2, "0")}
      </code>
      <button aria-label="Proyecto siguiente" onClick={() => move(1)}>
        <ArrowRight />
      </button>
      {paused && pinned && (
        <button className="resume" onClick={resume}>
          Reanudar recorrido
        </button>
      )}
      <span role="status" className="progress" data-reward={reward}>
        <span className="spoken">
          {paused && pinned ? "Recorrido pausado. " : ""}
          {projects[index].name}.{" "}
        </span>
        {reward
          ? "¡Exploraste todos los proyectos!"
          : visits.length + " de " + projects.length + " explorados"}
      </span>
    </div>
  );
  const selectors = ready && (
    <div className="pages" role="group" aria-label="Seleccionar proyecto">
      {projects.map((p, i) => (
        <button
          key={p.slug}
          title={p.name}
          aria-description={visits.includes(i) ? "Explorado" : undefined}
          aria-current={i === index ? "true" : undefined}
          onClick={() => choose(i)}
        >
          <span className="selector-name">{p.selectorName ?? p.name}</span>
          <span className="selector-area">{p.selectorArea ?? p.area}</span>
        </button>
      ))}
    </div>
  );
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
          motion.current.inspect ||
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
        if (
          motion.current.inspect ||
          !ready ||
          !frame ||
          !e.isPrimary ||
          e.button !== 0
        )
          return;
        frame.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          width: frame.clientWidth,
          time: e.timeStamp,
        };
      }}
      onPointerMove={pointer}
      onPointerLeave={() => {
        if (!drag.current && !motion.current.inspect) reset();
      }}
      onPointerCancel={reset}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        reset();
        if (
          moved.current &&
          Math.abs(dx) >
            Math.max(
              38,
              d.width *
                (Math.abs(dx) / Math.max(1, e.timeStamp - d.time) > 0.65
                  ? 0.105
                  : 0.16),
            )
        )
          move(dx < 0 ? 1 : -1);
      }}
      onClickCapture={(e) => {
        const a = (e.target as Element).closest<HTMLAnchorElement>("a");
        if (!a) return;
        if (moved.current && e.detail && a.matches(".photo")) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
          return;
        }
        if (
          a.pathname === casePath(projects[index]) &&
          !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
        ) {
          history.replaceState(
            { ...history.state, proyecto: index, pausa: true },
            "",
          );
        }
        visit(index);
      }}
    >
      {!ready && (
        <div className="manual">
          {projects.map((p, i) => (
            <label key={p.slug}>
              <input
                type="radio"
                name="proyecto"
                autoComplete="off"
                defaultChecked={!i}
              />
              <span className="selector-name">{p.selectorName ?? p.name}</span>
              <span className="selector-area">{p.selectorArea ?? p.area}</span>
            </label>
          ))}
        </div>
      )}
      <div className="slides">
        {(ready ? [projects[index]] : projects).map((p, i) => (
          <article key={i}>
            {card(p, motion.current, tick, controls, selectors)}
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
