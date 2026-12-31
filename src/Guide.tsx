import { StoryArt } from "./StoryArt";
import { useEffect, useRef, useState } from "react";
import Signal from "./Signal";
import type { Project } from "./content";
import { stories } from "./stories";

export default function Guide({ project }: { project: Project }) {
  const { slug } = project;
  const story = stories[slug];
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [guided, setGuided] = useState(false);
  useEffect(() => {
    const section = root.current!;
    const steps = Array.from(
      section.querySelectorAll<HTMLElement>(".sequence > li"),
    );
    const media = matchMedia(
      "(min-width: 901px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    function update() {
      frame = 0;
      if (!media.matches) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const pivot = innerHeight * 0.55;
      const active = Math.max(
        0,
        steps.filter((item) => item.getBoundingClientRect().top <= pivot)
          .length - 1,
      );
      setStep(active);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function resize() {
      setGuided(media.matches);
      schedule();
    }
    resize();
    media.addEventListener("change", resize);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", resize);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <section
      ref={root}
      id="demostracion"
      tabIndex={-1}
      aria-labelledby="guia"
      className="story"
    >
      <small>
        Demostración guiada ·{" "}
        {slug === "bi-olist" || slug === "hm-fashion"
          ? "Datos ficticios"
          : "Ejemplo ilustrativo"}
      </small>
      <h2 id="guia" data-entrance="title">
        {story.title}
      </h2>
      <div className="narrative" data-guided={guided}>
        <div className="stage-art" data-entrance="diagram">
          {slug === "live-whisper" ? (
            <Signal step={guided ? step : undefined} />
          ) : (
            guided && <StoryArt slug={slug} step={step} />
          )}
        </div>
        <ol className="sequence">
          {story.steps.map(([title, body], i) => (
            <li
              key={title}
              data-active={guided ? step === i : undefined}
              data-entrance="block"
            >
              <small>Paso 0{i + 1}</small>
              <h3>{title}</h3>
              <p>{body}</p>
              {slug !== "live-whisper" && !guided && (
                <StoryArt slug={slug} step={i} />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
