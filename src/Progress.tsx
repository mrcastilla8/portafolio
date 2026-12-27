import { useEffect, useRef } from "react";

export function progressAt(y: number, end: number) {
  if (end <= 0 || y <= 0) return 0;
  return y >= end - 1 ? 1 : y / end;
}

export default function Progress() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    // El contenedor permanece en el flujo incluso cuando Contacto se fija.
    const contact = document.getElementById("contacto");
    const target = contact?.closest(".scene") ?? contact;
    const root = document.documentElement;
    let frame = 0;
    function update() {
      frame = 0;
      const y = window.scrollY;
      const bottom = root.scrollHeight - root.clientHeight;
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const end = target
        ? Math.min(bottom, target.getBoundingClientRect().top + y - padding)
        : bottom;
      const fraction = progressAt(y, end);
      el.style.setProperty("--avance", String(fraction));
      el.setAttribute("aria-valuenow", String(Math.floor(fraction * 100)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(document.body);
    if (target) observer?.observe(target);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, []);
  return (
    <div
      ref={track}
      className="read-track"
      role="progressbar"
      aria-label="Progreso en la página"
      aria-valuenow={0}
    >
      <span />
    </div>
  );
}
