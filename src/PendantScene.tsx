import { useEffect, useMemo } from "react";
import { extend, useFrame, useThree } from "@react-three/fiber";
import { ShaderMaterial, Vector2, type Texture } from "three";

const Ceramic = extend(ShaderMaterial);

// Proyección local. El origen del péndulo coincide con el centro superior del recorte.
const vertexShader = `
  uniform sampler2D depthMap;
  uniform vec2 aim;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float depth = texture2D(depthMap,uv).r;
    float aspect = 416. / 792.;
    vec2 p = vec2(position.x * aspect, position.y - .5);
    p += aim * depth * .012 * smoothstep(.15,.45,1.-uv.y);
    gl_Position = vec4(2.*p.x/aspect, 1.+2.*p.y, 0., 1.);
  }
`;

const fragmentShader = `
  uniform sampler2D photo;
  uniform sampler2D depthMap;
  uniform vec2 aim;
  uniform float dark;
  varying vec2 vUv;
  float heightAt(vec2 offset) {
    return texture2D(depthMap, vUv + offset / vec2(416.,792.)).r;
  }
  void main() {
    vec4 base = texture2D(photo,vUv);
    if (base.a < .002) discard;
    vec2 dx = vec2(2.,0.);
    vec2 dy = dx.yx;
    vec3 n = normalize(vec3(heightAt(-dx)-heightAt(dx),heightAt(-dy)-heightAt(dy),.15));
    vec3 light = normalize(vec3(aim * .85 + vec2(-.28,.38) - (vUv-.5)*.6,1.));
    vec3 halfVec = normalize(light + vec3(0.,0.,1.));
    float spec = pow(max(dot(n,halfVec),0.),72.);
    float diffuse = dot(n,light);
    vec3 tint = mix(vec3(1.,.85,.68),vec3(.82,.91,1.),dark);
    vec3 color = base.rgb * (.91 + .14*diffuse + .06*dark);
    color += tint * (.085*spec + .018*pow(1.-n.z,3.));
    gl_FragColor = vec4(color,base.a);
    #include <colorspace_fragment>
  }
`;

export function PendantScene({
  host,
  textures,
  canvas,
}: {
  host: HTMLElement;
  textures: Texture[];
  canvas: HTMLCanvasElement;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const state = useMemo(
    () => ({
      target: new Vector2(),
      angle: 0,
      sensor: new Vector2(),
      light: new Vector2(),
      limit: 0.28,
      dragging: false,
      speed: 0.105,
      uniforms: {
        photo: { value: textures[0] },
        depthMap: { value: textures[1] },
        aim: { value: new Vector2() },
        dark: { value: 0 },
      },
    }),
    [textures],
  );
  useEffect(() => {
    function theme() {
      state.uniforms.dark.value = Number(
        document.documentElement.dataset.tema === "oscuro",
      );
      invalidate();
    }
    const observer = new MutationObserver(theme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-tema"],
    });
    theme();
    let pointer: number | null = null;
    let offset = 0;
    let last = 0;
    function measure() {
      const box = host.getBoundingClientRect();
      const gap = Math.min(
        box.left,
        document.documentElement.clientWidth - box.right,
      );
      state.limit = Math.max(
        0.04,
        Math.min(0.34, (gap - 12) / host.clientHeight),
      );
      invalidate();
    }
    const bounds = new ResizeObserver(measure);
    bounds.observe(host);
    window.addEventListener("resize", measure);
    measure();
    function angleAt(e: PointerEvent) {
      const box = host.getBoundingClientRect();
      return Math.atan2(
        box.left + box.width / 2 - e.clientX,
        Math.max(box.height * 0.24, e.clientY - box.top),
      );
    }
    function grab(e: PointerEvent) {
      if (e.target instanceof Element && e.target.closest("figcaption")) return;
      if (e.button !== 0 || !e.isPrimary || e.pointerType === "touch") return;
      e.preventDefault();
      pointer = e.pointerId;
      host.setPointerCapture(pointer);
      measure();
      offset = state.angle - angleAt(e);
      last = e.timeStamp;
      state.dragging = true;
      state.speed = 0;
      host.dataset.dragging = "true";
      invalidate();
    }
    function release(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      pointer = null;
      state.dragging = false;
      delete host.dataset.dragging;
      if (e.type !== "pointerup" || e.timeStamp - last > 80) state.speed = 0;
      reset();
    }
    function follow(e: PointerEvent) {
      if (pointer !== null && pointer !== e.pointerId) return;
      if (state.dragging) {
        const max = state.limit;
        const angle = Math.max(-max, Math.min(max, angleAt(e) + offset));
        const velocity =
          ((angle - state.angle) * 1000) / Math.max(8, e.timeStamp - last);
        state.speed = Math.max(-0.95, Math.min(0.95, velocity));
        state.angle = angle;
        last = e.timeStamp;
      }
      const box = host.getBoundingClientRect();
      state.target.set(
        (2 * (e.clientX - box.left)) / box.width - 1,
        1 - (2 * (e.clientY - box.top)) / box.height,
      );
      state.target.clampScalar(-1, 1);
      invalidate();
    }
    let timer = 0;
    function reset() {
      state.target.set(0, 0);
      invalidate();
    }
    function leave(e: PointerEvent) {
      clearTimeout(timer);
      if (e.pointerType === "touch") timer = window.setTimeout(reset, 500);
      else reset();
    }
    function enter(e: PointerEvent) {
      clearTimeout(timer);
      follow(e);
      state.speed += 0.075 * (state.target.x || 0.5);
    }
    function tilt() {
      state.sensor.set(
        Number(host.style.getPropertyValue("--swing")),
        Number(host.style.getPropertyValue("--pitch")),
      );
      invalidate();
    }
    tilt();
    host.addEventListener("pendant-tilt", tilt);
    host.dataset.interactive = "true";
    host.addEventListener("pointerdown", grab);
    host.addEventListener("pointerup", release);
    host.addEventListener("pointercancel", release);
    host.addEventListener("lostpointercapture", release);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", follow);
    host.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      bounds.disconnect();
      window.removeEventListener("resize", measure);
      host.removeEventListener("pendant-tilt", tilt);
      delete host.dataset.interactive;
      delete host.dataset.dragging;
      canvas.style.removeProperty("rotate");
      host.removeEventListener("pointerdown", grab);
      host.removeEventListener("pointerup", release);
      host.removeEventListener("pointercancel", release);
      host.removeEventListener("lostpointercapture", release);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", follow);
      host.removeEventListener("pointerleave", leave);
    };
  }, [host, invalidate, state, canvas]);
  useFrame((_, delta) => {
    if (canvas.hidden || canvas.parentElement !== host) return;
    const { aim } = state.uniforms;
    const dt = Math.min(delta, 0.25);
    state.light.copy(state.target).add(state.sensor).clampScalar(-1, 1);
    aim.value.lerp(state.light, 1 - Math.exp(-9 * dt));
    const equilibrium = state.target.x * 0.024;
    if (!state.dragging) {
      // Con pocos cuadros por segundo, integrar el tiempo transcurrido en pasos estables.
      const steps = Math.max(1, Math.ceil(dt * 90));
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        state.speed +=
          (-16 * Math.sin(state.angle - equilibrium) - 2.35 * state.speed) *
          step;
        state.angle += state.speed * step;
      }
    }
    if (Math.abs(state.angle) > state.limit) {
      state.angle = Math.sign(state.angle) * state.limit;
      state.speed = 0;
    }
    // Rotar el lienzo desde el anclaje evita recortar el traje al arrastrarlo.
    canvas.style.rotate = state.angle + "rad";
    const moving =
      (!state.dragging &&
        Math.abs(state.speed) + Math.abs(state.angle - equilibrium) > 0.002) ||
      aim.value.distanceTo(state.light) > 0.001;
    canvas.dataset.ready = "true";
    canvas.dataset.moving = String(moving);
    if (moving) invalidate();
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1, 64, 120]} />
      <Ceramic
        transparent
        uniforms={state.uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
