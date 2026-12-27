import { useEffect, useRef, useState } from "react";
import {
  fraction,
  indexReading,
  key,
  restoreReading,
  type Weights,
} from "./reading";

async function loadIndex(): Promise<Weights> {
  const data = document.getElementById("reading-index")?.textContent;
  if (data) return JSON.parse(data);
  if (import.meta.env.DEV) {
    const [{ renderToStaticMarkup }, { default: App }, { projects }] =
      await Promise.all([
        import("react-dom/server"),
        import("./App"),
        import("./content"),
      ]);
    return indexReading(
      [undefined, ...projects].map((project) =>
        renderToStaticMarkup(<App project={project} />),
      ),
    );
  }
  return {};
}
function observe(weights: Weights, show: (n: number) => void) {
  const seen = new Set<string>();
  const items = Array.from(
    document.querySelectorAll<HTMLElement>("main [data-read]"),
  );
  const nearby = new Set<HTMLElement>();
  const timers = new Map<HTMLElement, number>();
  let frame = 0,
    jumping = false,
    settle = 0;
  function restore() {
    try {
      for (const id of restoreReading(sessionStorage.getItem(key), weights))
        seen.add(id);
    } catch {
      /* Solo memoria */
    }
    show(fraction(weights, seen));
    schedule();
  }
  function visible(el: HTMLElement) {
    if (
      jumping ||
      document.hidden ||
      document.querySelector("dialog[open], nav.open") ||
      el.closest('[data-active="false"]')
    )
      return false;
    const { height, top, bottom } = el.getBoundingClientRect();
    return (
      height > 0 &&
      Math.min(bottom, innerHeight) - Math.max(85, top) >=
        Math.min(height, innerHeight - 85) / 2
    );
  }
  function cancel(el: HTMLElement) {
    clearTimeout(timers.get(el));
    timers.delete(el);
  }
  function check() {
    frame = 0;
    for (const el of nearby) {
      const id = el.dataset.read!;
      if (seen.has(id) || !Object.hasOwn(weights, id)) continue;
      if (!visible(el)) {
        cancel(el);
        continue;
      }
      if (timers.has(el)) continue;
      timers.set(
        el,
        window.setTimeout(() => {
          timers.delete(el);
          if (!el.isConnected || !visible(el)) return;
          seen.add(id);
          show(fraction(weights, seen));
          try {
            sessionStorage.setItem(key, JSON.stringify([...seen]));
          } catch {
            /* La barra sigue funcionando en memoria. */
          }
        }, 600),
      );
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(check);
  }
  function scroll() {
    if (jumping) {
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        jumping = false;
        schedule();
      }, 180);
    }
    schedule();
  }
  function jump() {
    jumping = true;
    timers.forEach((_, el) => cancel(el));
    scroll();
  }
  function link(e: MouseEvent) {
    if ((e.target as Element).closest("a[href*='#']")) jump();
  }
  function suspend() {
    timers.forEach((_, el) => cancel(el));
    if (!document.hidden) schedule();
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) nearby.add(el);
        else {
          nearby.delete(el);
          cancel(el);
        }
      }
      schedule();
    },
    { rootMargin: "-85px 0px 0px" },
  );
  items.forEach((el) => observer.observe(el));
  const cards = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        for (const el of [
          node,
          ...node.querySelectorAll<HTMLElement>("[data-read]"),
        ]) {
          observer.unobserve(el);
          nearby.delete(el);
          cancel(el);
        }
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches("[data-read]")) observer.observe(node);
        node
          .querySelectorAll("[data-read]")
          .forEach((el) => observer.observe(el));
      }
    }
    schedule();
  });
  const slides = document.querySelector(".slides");
  if (slides) cards.observe(slides, { childList: true, subtree: true });
  const mutations = new MutationObserver(schedule);
  mutations.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-active", "open", "aria-expanded"],
  });
  window.addEventListener("pageshow", restore);
  window.addEventListener("pagehide", suspend);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("hashchange", jump);
  document.addEventListener("click", link, true);
  document.addEventListener("visibilitychange", suspend);
  restore();
  return () => {
    observer.disconnect();
    mutations.disconnect();
    cards.disconnect();
    clearTimeout(settle);
    cancelAnimationFrame(frame);
    timers.forEach((_, el) => cancel(el));
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("pagehide", suspend);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("hashchange", jump);
    document.removeEventListener("click", link, true);
    document.removeEventListener("visibilitychange", suspend);
  };
}
export default function Progress() {
  const track = useRef<HTMLDivElement>(null);
  // La posición actual es reversible. El registro de lectura es acumulativo.
  useEffect(() => {
    const el = track.current!;
    let frame = 0;
    function update() {
      frame = 0;
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      const position =
        distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
      el.style.setProperty("--position-page", String(position));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(document.body);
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
  const [value, setValue] = useState<number | null>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    let closed = false,
      stop: (() => void) | undefined;
    loadIndex()
      .then((weights) => {
        if (!closed && Object.keys(weights).length)
          stop = observe(weights, setValue);
      })
      .catch(() => setValue(null));
    return () => {
      closed = true;
      stop?.();
    };
  }, []);
  return (
    <div
      ref={track}
      className="read-track"
      title="Línea terracota: contenido explorado · Punto: posición en esta página"
      role={value === null ? undefined : "progressbar"}
      aria-label={value === null ? undefined : "Contenido explorado"}
      aria-valuenow={value === null ? undefined : Math.floor(value * 100)}
    >
      <span style={{ transform: "scaleX(" + (value ?? 0) + ")" }} />
      <i aria-hidden="true" />
    </div>
  );
}
