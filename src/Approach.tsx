import {
  ArrowDownRight,
  ArrowUpRight,
  AudioLines,
  FileSearch,
  Workflow,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { approach, bySlug } from "./stories";
import { casePath } from "./content";

const glyphs = [AudioLines, Workflow, FileSearch];
const labels = [
  ["Llamada", "Voz aislada", "Subtítulo"],
  ["Lote", "Fila fallida", "Reintento"],
  ["Documento", "Texto", "Dato"],
];
export default function Approach() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const items = Array.from(root.current!.querySelectorAll("article"));
    let frame = 0;
    function update() {
      frame = 0;
      const midpoint = innerHeight * 0.52;
      const positions = items.map((el) => el.getBoundingClientRect().top);
      setCurrent(
        Math.max(0, positions.filter((y) => y <= midpoint).length - 1),
      );
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  const Icon = glyphs[current];
  return (
    <section id="enfoque" tabIndex={-1} ref={root}>
      <div className="method-index">
        <small>Mi enfoque</small>
        <h2>Cómo trabajo</h2>
        <div className="method-plate" aria-hidden="true" key={current}>
          <Icon strokeWidth={1.25} />
          <div>
            {labels[current].map((label, i) => (
              <span key={label}>
                {i !== 0 && <ArrowDownRight />}
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div>
        {approach.map((a, i) => (
          <article key={a.slug} data-current={i === current}>
            <small>
              0{i + 1} / {a.title}
            </small>
            <h3 data-read={"criterio-" + a.slug}>{a.question}</h3>
            <p data-read={"tarea-" + a.slug}>{a.body}</p>
            <p data-read={"ejemplo-" + a.slug}>{a.example}</p>
            <div className="actions">
              <a href={casePath(bySlug(a.slug)) + "#demostracion"}>
                {a.link}
                <ArrowUpRight />
              </a>
              {i === 2 && (
                <a href={casePath(bySlug("marketing-crm")) + "#demostracion"}>
                  Ver la cola de llamadas
                  <ArrowUpRight />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
