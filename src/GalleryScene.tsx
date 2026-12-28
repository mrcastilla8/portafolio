import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  DirectionalLight,
  HemisphereLight,
  Raycaster,
  Vector2,
  MathUtils,
  PerspectiveCamera,
} from "three";
import { loadCeramic } from "./ceramica";
export { loadCeramic };
const seen = new Set<string>();
function first(slug: string) {
  const key = "entrada:" + slug;
  if (seen.has(key)) return false;
  seen.add(key);
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    /* memoria local */
  }
  return true;
}
export function GalleryScene({
  model,
  host,
  canvas,
  slug,
}: {
  model: Awaited<ReturnType<typeof loadCeramic>>;
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  slug: string;
}) {
  const lights = useMemo(() => {
    const key = new DirectionalLight(0xffefdf, 2.82);
    key.position.set(-5, 4, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.012;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 3;
    key.shadow.intensity = 0.71;
    Object.assign(key.shadow.camera, {
      left: -3.6,
      right: 3.6,
      top: 3.6,
      bottom: -3.6,
      near: 0.2,
      far: 16,
    });
    key.shadow.camera.updateProjectionMatrix();
    const rim = new DirectionalLight(0xffdfbb, 0.29);
    rim.position.set(3, 3, -4);
    return [new HemisphereLight(0xfff7eb, 0x926e5b, 1.2), key, rim];
  }, []);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    let live = true;
    const fallback = () => {
      if (live) {
        canvas.dataset.finish = "base";
        invalidate();
      }
    };
    const timeout = window.setTimeout(fallback, 4000);
    void model
      .illuminate(gl)
      .then((result) => {
        window.clearTimeout(timeout);
        if (live && result) {
          canvas.dataset.finish =
            result.maps && result.environment ? "studio" : "base";

          invalidate();
        }
      })
      .catch(fallback);
    const old = gl.shadowMap.enabled;
    gl.shadowMap.enabled = true;
    return () => {
      live = false;
      window.clearTimeout(timeout);
      delete canvas.dataset.finish;
      gl.shadowMap.enabled = old;
      for (const light of lights) light.dispose();
    };
  }, [gl, lights, model, canvas, invalidate]);
  const state = useRef({
    visible: false,
    time: 0,
    start: -1,
    angle: 0,

    slow: 0,
    travel: 0,
  });
  useEffect(() => {
    const m = state.current;
    const obs = new IntersectionObserver(([e]) => {
      m.visible = e.isIntersecting;
      if (m.visible) invalidate();
    });
    obs.observe(host);
    const wake = () => invalidate();
    function travel() {
      if (!m.visible) return;
      const rect = host.getBoundingClientRect();
      m.travel = MathUtils.clamp(
        (innerHeight / 2 - rect.top - rect.height / 2) / innerHeight,
        -0.5,
        0.5,
      );
    }
    window.addEventListener("scroll", travel, { passive: true });
    const changes = new MutationObserver(wake);
    changes.observe(host, {
      attributes: true,
      attributeFilter: ["data-paused", "data-choice", "data-angle"],
    });
    changes.observe(canvas, { attributes: true, attributeFilter: ["hidden"] });
    changes.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-tema"],
    });
    document.addEventListener("visibilitychange", wake);
    function hit(event: Event) {
      const e = (event as CustomEvent<[number, number]>).detail;
      if (!cameraRef.current) return;
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2(...e), cameraRef.current!);
      const obj = ray.intersectObjects(model.parts, true)[0]?.object;
      if (obj)
        host.dispatchEvent(
          new CustomEvent("piece", { detail: obj.userData.index }),
        );
    }
    host.addEventListener("pick", hit);
    return () => {
      window.removeEventListener("scroll", travel);
      obs.disconnect();
      changes.disconnect();
      document.removeEventListener("visibilitychange", wake);
      host.removeEventListener("pick", hit);
      model.dispose();
    };
  }, [host, model, invalidate]);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  useFrame(({ camera, size, setDpr }, delta) => {
    const m = state.current;
    if (
      !canvas.dataset.finish ||
      canvas.hidden ||
      !m.visible ||
      document.hidden ||
      !(camera instanceof PerspectiveCamera)
    )
      return;
    cameraRef.current = camera as PerspectiveCamera;
    const photo = location.search.includes("render=1");
    const paused = host.dataset.paused === "true" || photo;
    const s = Number(host.dataset.choice ?? -1);
    const dt = Math.min(delta, 0.06);
    if (m.start < 0) {
      m.start = first(slug) && !paused ? 0 : 2;
      canvas.dataset.entry = m.start ? "reposo" : "entrada";
    }
    if (!paused) m.time += dt;
    if (paused || s >= 0 || host.dataset.angle !== "0") m.start = 2;
    m.start = Math.min(2, m.start + dt);
    const e = 1 - Math.pow(1 - m.start / 2, 3);
    const angle = Number(host.dataset.angle || 0);
    m.angle = MathUtils.damp(m.angle, angle, 12, dt);
    const t = m.time;
    const aspect = size.width / size.height;
    const travel = photo || paused || s >= 0 ? 0 : m.travel;
    camera.position.set(
      0,
      0,
      Math.max(9, 14 / aspect) + 0.8 * (1 - e) - travel * 0.48,
    );
    lights[1].position.x = -4 + travel * 2;
    camera.rotation.set(0, 0, 0);
    cameraRef.current.fov = 27;
    cameraRef.current.updateProjectionMatrix();
    const dark = document.documentElement.dataset.tema === "oscuro";
    lights[0].intensity = dark ? 0.48 : 0.68;

    model.root.rotation.set(0.11, m.angle + 0.055 * Math.sin(t * 0.78), 0);
    model.root.scale.setScalar(
      slug === "live-whisper" ? 0.84 : slug === "productos-ofertas" ? 0.94 : 1,
    );
    if (slug === "sgpi" && (s === 0 || s === 1))
      model.root.scale.multiplyScalar(1.035);
    // Reservar margen al acercar las esquinas del libro o las fichas a la cámara.
    if (slug === "sgpi" || slug === "productos-ofertas")
      model.root.scale.multiplyScalar(1 - 0.09 * Math.abs(Math.sin(m.angle)));
    model.root.position.y = 0.036 * Math.sin(t * 1.2);
    for (const g of model.parts) {
      // La encuadernación, las ramas y sus hojas comparten profundidad.
      const bound = slug === "sgpi" && g.name !== "lens";
      const active = !bound && g.userData.index === s;
      g.position.z = paused
        ? g.userData.z + (active ? 0.38 : 0)
        : MathUtils.damp(
            g.position.z,
            g.userData.z + (active ? 0.38 : 0),
            10,
            dt,
          );
      g.scale.setScalar(bound ? 1 : (0.77 + 0.23 * e) * (active ? 1.06 : 1));
    }
    for (const update of model.updates) update(e, t, s);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (m.start === 2 && canvas.dataset.entry !== "reposo")
      canvas.dataset.entry = "reposo";
    if (delta > 0.039 && ++m.slow === 24 && !photo) setDpr(1);
    if (!paused || Math.abs(angle - m.angle) > 0.001) invalidate();
  });
  return (
    <>
      {lights.map((l) => (
        <primitive key={l.uuid} object={l} />
      ))}
      <primitive object={model.root} />
    </>
  );
}
