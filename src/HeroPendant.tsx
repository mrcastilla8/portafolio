import { useEffect, useState, useRef } from "react";
import { Smartphone } from "lucide-react";

import { trackPendant, requestSensors, hasSensors } from "./pendantMotion";

export default function HeroPendant() {
  const host = useRef<HTMLElement>(null);
  const [available, setAvailable] = useState(false);
  const [mode, setMode] = useState<
    "off" | "pending" | "on" | "denied" | "missing"
  >("off");
  useEffect(() => {
    if (!window.isSecureContext || !hasSensors() || !navigator.maxTouchPoints)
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
    setMode("pending");
    try {
      const allowed = await requestSensors();
      setMode(allowed ? "on" : "denied");
    } catch {
      setMode("denied");
    }
  }
  useEffect(() => {
    if (!available || mode !== "on" || !host.current) return;
    return trackPendant(host.current, () => setMode("missing"));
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
