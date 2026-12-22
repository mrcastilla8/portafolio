import { AudioLines, ArrowUpRight } from "lucide-react";
import { profile, projects } from "./content";

function Wave() {
  return (
    <svg className="wave" aria-hidden="true" viewBox="0 0 500 220">
      {Array.from({ length: 125 }, (_, i) => {
        const x = i * 4 + 2;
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
      <div className="caption">
        <code>Audio de la aplicación → Texto</code>
        <h3>Del audio a los subtítulos</h3>
        <p>
          WASAPI captura el sonido de una aplicación. Python filtra la señal y
          Whisper convierte la voz en texto localmente.
        </p>
      </div>
    </aside>
  );
}
