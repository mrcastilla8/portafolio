import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AgXToneMapping,
  BasicShadowMap,
  PCFShadowMap,
  Mesh,
  PlaneGeometry,
  ShadowMaterial,
  DirectionalLight,
  HemisphereLight,
  Raycaster,
  Vector2,
  MathUtils,
  PerspectiveCamera,
} from "three";
import { type loadCeramic, ceramicQueue } from "./ceramica";
import { projects } from "./content";
import { colorLut } from "./colorEstudio";
import { studioPass, studioMaterial } from "./studio";
export { ceramicQueue };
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
  queue,
  host,
  canvas,
  slug,
}: {
  model: Awaited<ReturnType<typeof loadCeramic>>;
  queue: ReturnType<typeof ceramicQueue>;
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  slug: string;
}) {
  // El suelo recibe sombras sin tapar el fondo editorial del tema.
  const floor = useMemo(() => {
    const heights: Record<string, number> = {
      "live-whisper": 1.32,
      "hm-fashion": 1.65,
      "marketing-crm": 1.5,
      sgpi: 1.72,
      "bi-olist": 1.39,
      "productos-ofertas": 1.57,
    };
    const mesh = new Mesh(
      new PlaneGeometry(18, 18),
      new ShadowMaterial({
        color: 0x060f21,
        transparent: true,
        depthWrite: false,
      }),
    );
    const resolution = new Vector2();
    mesh.onBeforeRender = (renderer) => {
      renderer.getDrawingBufferSize(resolution);
    };
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.viewportSize = { value: resolution };
      shader.fragmentShader =
        "uniform vec2 viewportSize;\n" +
        shader.fragmentShader.replace(
          "#include <tonemapping_fragment>",
          `
          vec2 edge=1.0-abs(2.0*gl_FragCoord.xy/viewportSize-1.0);
          gl_FragColor.a*=smoothstep(0.,.28,min(edge.x,edge.y));
          #include <tonemapping_fragment>
        `,
        );
    };
    mesh.receiveShadow = true;
    mesh.rotation.x = -Math.PI / 2 + 0.235;
    const h = heights[slug] ?? 1.6;
    mesh.position.set(0, -h * Math.cos(0.235), -h * Math.sin(0.235));
    return mesh;
  }, [slug]);
  const lights = useMemo(() => {
    const key = new DirectionalLight(0xffefdf, 3.55);
    key.position.set(-5, 6, 4.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.012;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 14;
    key.shadow.intensity = 0.84;
    Object.assign(key.shadow.camera, {
      left: -3.6,
      right: 3.6,
      top: 3.6,
      bottom: -3.6,
      near: 0.2,
      far: 16,
    });
    key.shadow.camera.updateProjectionMatrix();
    const rim = new DirectionalLight(0xffe7cd, 1.02);
    rim.position.set(1, 4, -2);
    return [new HemisphereLight(0xfff7eb, 0x926e5b, 1.2), key, rim];
  }, []);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const pass = useRef<ReturnType<typeof studioPass> | null>(null);
  const photo = location.search.includes("render=1");
  const saving = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection?.saveData;
  useEffect(() => {
    let live = true;
    const fallback = () => {
      if (live) {
        canvas.dataset.finish = "base";
        invalidate();
      }
    };
    // La malla ya contiene color y luz horneada. No bloquear la entrada por HDR o KTX2.
    canvas.dataset.finish = "base";
    invalidate();
    void model
      .illuminate(gl)
      .then((result) => {
        if (live && result) {
          canvas.dataset.finish =
            result.maps && result.environment ? "studio" : "base";

          invalidate();
        }
      })
      .catch(fallback);
    const previousTone = gl.toneMapping,
      previousExposure = gl.toneMappingExposure;
    gl.toneMapping = AgXToneMapping;
    gl.toneMappingExposure = 1.56;
    const oldType = gl.shadowMap.type;
    const rich =
      !saving &&
      innerWidth > 640 &&
      gl.extensions.has("EXT_color_buffer_float");
    const direct = colorLut(false);
    for (const mat of [...model.materials, floor.material])
      studioMaterial(mat, direct);
    if (rich) {
      gl.shadowMap.type = BasicShadowMap;
      pass.current = studioPass(gl);
    }
    const old = gl.shadowMap.enabled;
    gl.shadowMap.enabled = true;
    return () => {
      live = false;
      direct.dispose();
      pass.current?.dispose();
      pass.current = null;
      gl.shadowMap.type = oldType;
      delete canvas.dataset.ready;
      delete canvas.dataset.entry;
      delete canvas.dataset.finish;
      gl.shadowMap.enabled = old;
      gl.toneMapping = previousTone;
      gl.toneMappingExposure = previousExposure;
      floor.geometry.dispose();
      floor.material.dispose();
      for (const light of lights) light.dispose();
    };
  }, [gl, lights, model, canvas, invalidate, floor, saving]);
  const state = useRef({
    visible: false,
    time: 0,
    start: -1,
    angle: 0,

    idle: 0,
    amplitude: 1,
    decoded: false,
    slow: 0,
    travel: 0,
  });
  useEffect(() => {
    const m = state.current;
    let advance: number | undefined;
    const obs = new IntersectionObserver(([e]) => {
      m.visible = e.isIntersecting;
      window.clearTimeout(advance);
      if (!m.visible) return;
      invalidate();
      if (!photo && !saving && host.closest(".preview")) {
        advance = window.setTimeout(() => {
          if (cancelled || canvas.hidden || document.hidden || !m.visible)
            return;
          const index = projects.findIndex((p) => p.slug === slug);
          queue.prepare(projects[(index + 1) % projects.length].slug, gl);
        }, 650);
      }
    });
    obs.observe(host);
    const plate = new Image();
    plate.alt = "";
    plate.className = "cycles-plate";
    plate.fetchPriority = "low";
    const timer = setTimeout(() => {
      if (saving || photo) return;
      plate.src = "/esculturas/" + slug + "-cycles.webp";
      plate
        .decode()
        .then(() => {
          if (cancelled) return;
          host.appendChild(plate);
          m.decoded = true;
          invalidate();
        })
        .catch(() => {});
    }, 1800);
    let cancelled = false;
    const wake = () => {
      m.idle = 0;
      invalidate();
    };
    host.addEventListener("pointerdown", wake);
    function travel() {
      if (!m.visible) return;
      wake();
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
      cancelled = true;
      clearTimeout(timer);
      window.clearTimeout(advance);
      plate.remove();
      host.removeEventListener("pointerdown", wake);
      delete canvas.dataset.hybrid;
      obs.disconnect();
      changes.disconnect();
      document.removeEventListener("visibilitychange", wake);
      host.removeEventListener("pick", hit);
      model.dispose();
    };
  }, [host, model, invalidate, canvas, slug, saving, photo, queue, gl]);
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
    if (!paused) m.idle += Math.min(delta, 0.25);
    const rest =
      m.decoded &&
      !paused &&
      s < 0 &&
      angle === 0 &&
      Math.abs(aspect - 1.6) < 0.012 &&
      m.idle > 4;
    if (photo) m.amplitude = 0;
    else if (!paused)
      m.amplitude = MathUtils.damp(m.amplitude, rest ? 0 : 1, 5, dt);
    const still =
      (rest && m.amplitude < 0.003 && Math.abs(m.angle) < 0.001) ||
      (paused && canvas.dataset.hybrid === "still" && angle === 0 && s < 0);
    const a = still ? 0 : m.amplitude;
    if (canvas.dataset.hybrid !== (still ? "still" : "live"))
      canvas.dataset.hybrid = still ? "still" : "live";
    const travel = photo || paused || s >= 0 ? 0 : m.travel * a;
    camera.position.set(
      0,
      0,
      Math.max(9, 14 / aspect) + 0.8 * (1 - e) - travel * 0.48,
    );
    lights[1].position.x = -5 + travel * 1.4;
    camera.rotation.set(0, 0, 0);
    cameraRef.current.fov = 27;
    cameraRef.current.updateProjectionMatrix();
    const dark = document.documentElement.dataset.tema === "oscuro";
    lights[0].intensity = 0.41;

    floor.material.opacity = dark ? 0.52 : 0.24;
    model.root.rotation.set(
      0.235,
      m.angle + 0.065 + a * 0.055 * Math.sin(t * 0.78),
      0,
    );
    model.root.scale.setScalar(
      slug === "live-whisper" ? 0.84 : slug === "productos-ofertas" ? 0.877 : 1,
    );
    if (slug === "sgpi" && (s === 0 || s === 1))
      model.root.scale.multiplyScalar(1.035);
    // Reservar margen al acercar las esquinas del libro o las fichas a la cámara.
    if (slug === "sgpi" || slug === "productos-ofertas")
      model.root.scale.multiplyScalar(1 - 0.09 * Math.abs(Math.sin(m.angle)));
    model.root.position.y = a * 0.036 * Math.sin(t * 1.2);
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
    for (const update of model.updates) update(e, t, s, a);

    if (m.start === 2 && canvas.dataset.entry !== "reposo")
      canvas.dataset.entry = "reposo";
    m.slow = delta > 0.039 ? m.slow + 1 : Math.max(0, m.slow - 1);
    if (m.slow === 24 && !photo) {
      if (pass.current) {
        gl.shadowMap.type = PCFShadowMap;
        for (const mat of [...model.materials, floor.material])
          mat.needsUpdate = true;
      }
      pass.current?.dispose();
      pass.current = null;
      setDpr(1);
    }
    if ((!paused && !still) || Math.abs(angle - m.angle) > 0.001) invalidate();
  });
  useFrame(({ scene, camera }) => {
    if (
      canvas.hidden ||
      !state.current.visible ||
      document.hidden ||
      !canvas.dataset.finish
    )
      return;
    if (pass.current && camera instanceof PerspectiveCamera)
      pass.current.draw(
        scene,
        camera,
        Math.max(0, 1 - state.current.start / 2),
      );
    else gl.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }, 1);
  return (
    <>
      {lights.map((l) => (
        <primitive key={l.uuid} object={l} />
      ))}
      <primitive object={floor} />
      <primitive object={model.root} />
    </>
  );
}
