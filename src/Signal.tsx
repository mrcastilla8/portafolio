import {
  AudioLines,
  ArrowUpRight,
  AppWindow,
  SlidersHorizontal,
  Cpu,
  Captions,
} from "lucide-react";
import { profile, projects } from "./content";

function Wave() {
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
            stroke={x < 292 ? "var(--wave)" : "var(--cream)"}
            strokeWidth="2.6"
            strokeLinecap="round"
            d={
              "M" + x + " " + (110 - h).toFixed(1) + "V" + (110 + h).toFixed(1)
            }
          />
        );
      })}
      <path stroke="var(--yellow)" d="M292 10V210" />
      <circle cx="292" cy="10" r="5" fill="var(--yellow)" />
    </svg>
  );
}
export default function Signal() {
  return (
    <aside aria-label="Esquema de Live Whisper">
      <div className="panel">
        <code>
          <AudioLines /> Live Whisper Assistant
        </code>
        <a
          href={profile.github + "/" + projects[0].repo}
          aria-label="Código de Live Whisper Assistant"
        >
          <ArrowUpRight />
        </a>
      </div>
      <div className="grid">
        <Wave />
      </div>
      <ol className="pipeline" aria-label="Del audio a los subtítulos">
        <li>
          <AppWindow />
          <strong>Captura</strong>
          <span>Audio por aplicación</span>
        </li>
        <li>
          <SlidersHorizontal />
          <strong>Proceso</strong>
          <span>Filtros DSP en Python</span>
        </li>
        <li>
          <Cpu />
          <strong>Inferencia</strong>
          <span>Voz a texto con Whisper</span>
        </li>
        <li>
          <Captions />
          <strong>Salida</strong>
          <span>Subtítulos en pantalla</span>
        </li>
      </ol>
    </aside>
  );
}
