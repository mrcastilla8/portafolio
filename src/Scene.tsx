import { useEffect, useRef, type ReactNode } from "react";

export function Scene({
  children,
  steps = 1,
}: {
  children: ReactNode;
  steps?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = ref.current!;
    const panel = track.firstElementChild as HTMLElement;
    const media = matchMedia(
      "(min-width: 901px) and (prefers-reduced-motion: no-preference)",
    );
    if (!("ResizeObserver" in window && "IntersectionObserver" in window))
      return;
    const target = steps > 1;
    let frame = 0,
      near = false,
      dirty = true,
      span = 0,
      last = -1;
    const top = 85;
    function update() {
      frame = 0;
      const y = track.getBoundingClientRect().top;
      if (dirty) {
        dirty = false;
        const height = panel.offsetHeight;
        const fits = height + top <= innerHeight;
        track.style.setProperty("--panel-height", height + "px");
        span =
          media.matches && fits
            ? Math.round(innerHeight * (steps > 1 ? 0.63 * steps : 0.32))
            : 0;
        track.style.setProperty("--travel", span + "px");
        track.toggleAttribute("data-pinned", span > 0);
        last = -1;
      }
      const progress = span ? Math.max(0, Math.min(1, (top - y) / span)) : 0;
      if (last === progress) return;
      last = progress;
      track.style.setProperty("--scene", String(progress));
      if (target)
        track.dispatchEvent(
          new CustomEvent("scene-progress", { detail: { progress, span } }),
        );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      dirty = true;
      schedule();
    }
    function scroll() {
      if (near) schedule();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(panel);
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(track);
    media.addEventListener("change", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    update();
    // La hidratación cambia la altura de las escenas anteriores al ancla.
    const destination = location.hash.slice(1);
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    const anchor =
      destination && panel.id === destination && nav?.type === "navigate"
        ? requestAnimationFrame(() => {
            if (location.hash.slice(1) === destination)
              panel.scrollIntoView({ behavior: "instant", block: "start" });
          })
        : 0;
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(anchor);
      resize.disconnect();
      observer.disconnect();
      media.removeEventListener("change", measure);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
    };
  }, [steps]);
  return (
    <div className="scene" ref={ref}>
      {children}
    </div>
  );
}
