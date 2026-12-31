import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  AudioLines,
  ArrowUpRight,
  AppWindow,
  SlidersHorizontal,
  Cpu,
  Captions,
} from "lucide-react";
import { projects } from "./content";

const Wave = memo(function Wave() {
  return (
    <svg
      className="wave"
      aria-hidden="true"
      preserveAspectRatio="none"
      viewBox="0 0 500 220"
    >
      {Array.from({ length: 100 }, (_, i) => {
        const x = i * 5 + 2;
        const peak = (c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
        const h =
          3 +
          (34 * peak(75, 24) +
            92 * peak(170, 41) +
            57 * peak(266, 23) +
            85 * peak(352, 35) +
            29 * peak(433, 17)) *
            (0.68 + 0.22 * Math.cos(i * 1.73) + 0.1 * Math.sin(i * 0.56));
        return (
          <path
            key={i}
            data-zone={Math.floor(i / 25)}
            stroke={"var(--cream)"}
            strokeWidth="2.6"
            strokeLinecap="round"
            d={
              "M" + x + " " + (110 - h).toFixed(1) + "V" + (110 + h).toFixed(1)
            }
          />
        );
      })}
    </svg>
  );
});
const stages = [
  [
    AppWindow,
    "Captura",
    "Audio por aplicación",
    "La biblioteca nativa aísla el audio del proceso elegido.",
  ],
  [
    SlidersHorizontal,
    "Proceso",
    "Filtros DSP en Python",
    "Python convierte la señal a mono a 16 kHz y agrupa la voz.",
  ],
  [
    Cpu,
    "Inferencia",
    "Voz a texto con Whisper",
    "Whisper transcribe cada fragmento de voz en el equipo local.",
  ],
  [
    Captions,
    "Salida",
    "Subtítulos en pantalla",
    "La interfaz actualiza el segmento hasta recibir el texto final.",
  ],
] as const;
export default function Signal({ step }: { step?: number }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  useEffect(() => {
    setReady(true);
    return () => cancelAnimationFrame(frame.current);
  }, []);
  function select(i: number, x = (i + 0.5) / 4) {
    cancelAnimationFrame(frame.current);
    grid.current?.style.setProperty("--position", x * 100 + "%");
    setActive(i);
  }
  useEffect(() => {
    if (step !== undefined) select(step);
  }, [step]);
  function explore({ clientX }: PointerEvent) {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = grid.current?.getBoundingClientRect();
      if (!box?.width || box.bottom < 0 || box.top > innerHeight) return;
      const x = Math.min(0.999, Math.max(0, (clientX - box.left) / box.width));
      select(Math.floor(x * 4), x);
    });
  }
  return (
    <aside aria-label="Esquema de Live Whisper">
      <div className="panel">
        <code>
          <AudioLines /> Live Whisper Assistant
        </code>
        <a
          href={projects[0].repo}
          aria-label="Código de Live Whisper Assistant"
        >
          <ArrowUpRight />
        </a>
      </div>
      <div
        className="grid"
        ref={grid}
        data-stage={active}
        onPointerMove={explore}
        onPointerDown={explore}
      >
        <Wave />

        {ready && <i />}
        <div
          onPointerMove={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="signal-note"
          aria-live="polite"
        >
          <span key={active}>{stages[active][3]}</span>
        </div>
      </div>
      <ol
        className="pipeline"
        data-guided-stage={step === undefined ? undefined : active}
        style={
          step === undefined
            ? undefined
            : ({
                "--signal-progress": (active + 1) / stages.length,
              } as CSSProperties)
        }
        aria-label="Del audio a los subtítulos"
      >
        {stages.map(([Icon, name, detail], i) => (
          <li
            key={name}
            data-completed={step !== undefined && i < active ? true : undefined}
          >
            <Icon />
            <strong>{name}</strong>
            <span>{detail}</span>
            {ready && (
              <button
                aria-label={i === 1 ? "Procesamiento" : name}
                aria-pressed={active === i}
                onClick={() => select(i)}
              />
            )}
          </li>
        ))}
      </ol>
    </aside>
  );
}
