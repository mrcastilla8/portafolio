import { useEffect, useState, useRef } from "react";
import { Smartphone } from "lucide-react";

type OrientationAPI = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export default function HeroPendant() {
  const host = useRef<HTMLElement>(null);
  const [available, setAvailable] = useState(false);
  const [mode, setMode] = useState<
    "off" | "pending" | "on" | "denied" | "missing"
  >("off");
  useEffect(() => {
    if (
      !window.isSecureContext ||
      !window.DeviceOrientationEvent ||
      !navigator.maxTouchPoints
    )
      return;
    const media = matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => {
      setAvailable(media.matches);
      if (!media.matches) setMode("off");
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  async function toggle() {
    if (mode === "on") {
      setMode("off");
      return;
    }
    const api = window.DeviceOrientationEvent as OrientationAPI;
    setMode("pending");
    try {
      const allowed =
        !api.requestPermission || (await api.requestPermission()) === "granted";
      setMode(allowed ? "on" : "denied");
    } catch {
      setMode("denied");
    }
  }
  useEffect(() => {
    if (!available || mode !== "on" || !host.current) return;
    const element = host.current;
    let baseline: number | undefined;
    let last = 0;
    let rotation = 0;
    let timer = 0;
    let visible = false;
    function tilt(value: number) {
      last = value;
      element.style.setProperty("--tilt", value + "");
      element.dispatchEvent(new CustomEvent("pendant-tilt", { detail: value }));
    }
    function read(event: DeviceOrientationEvent) {
      const { beta, gamma } = event;
      if (
        beta === null ||
        gamma === null ||
        !Number.isFinite(beta) ||
        !Number.isFinite(gamma)
      )
        return;
      clearTimeout(timer);
      const angle = screen.orientation?.angle ?? window.orientation ?? 0;
      if (rotation !== angle) {
        rotation = angle;
        baseline = undefined;
        tilt(0);
      }
      const rad = Math.PI / 180;
      // Proyectar la gravedad sobre el eje horizontal de la pantalla.
      const horizontal =
        Math.sin(gamma * rad) * Math.cos(beta * rad) * Math.cos(angle * rad) +
        Math.sin(beta * rad) * Math.sin(angle * rad);
      baseline ??= horizontal;
      const value = Math.max(-1, Math.min(1, (horizontal - baseline) * 2.4));
      if (Math.abs(last - value) > 0.025) tilt(value);
    }
    function sync() {
      clearTimeout(timer);
      window.removeEventListener("deviceorientation", read);
      baseline = undefined;
      tilt(0);
      if (visible && !document.hidden) {
        timer = window.setTimeout(() => setMode("missing"), 4500);
        window.addEventListener("deviceorientation", read);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      visible = false;
      sync();
    };
  }, [available, mode]);

  return (
    <figure className="pendant" ref={host}>
      <img
        src="/marco.webp"
        width="416"
        height="792"
        alt=""
        fetchPriority="high"
      />
      {available && (
        <figcaption>
          <button
            type="button"
            onClick={toggle}
            disabled={mode === "pending"}
            aria-pressed={mode === "on"}
          >
            <Smartphone aria-hidden="true" />
            {mode === "on"
              ? "Desactivar inclinación"
              : mode === "pending"
                ? "Esperando permiso…"
                : "Activar inclinación"}
          </button>
          <span role="status">
            {mode === "denied"
              ? "Permiso denegado. Puedes tocar la figura."
              : mode === "missing"
                ? "Sin datos del sensor. Puedes tocar la figura."
                : ""}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
