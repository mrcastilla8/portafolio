import { useEffect, useMemo } from "react";
import { extend, useFrame, useThree } from "@react-three/fiber";
import { ShaderMaterial, Vector2, type Texture } from "three";

const Ceramic = extend(ShaderMaterial);

// Proyección local. El origen del péndulo coincide con el centro superior del recorte.
const vertexShader = `
  uniform sampler2D depthMap;
  uniform vec2 aim;
  uniform float swing;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float depth = texture2D(depthMap,uv).r;
    float aspect = 416. / 792.;
    vec2 p = vec2(position.x * aspect, position.y - .5);
    p += aim * depth * .012 * smoothstep(.15,.45,1.-uv.y);
    float c = cos(swing), s = sin(swing);
    p = mat2(c,s,-s,c)*p;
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
      speed: 0.105,
      uniforms: {
        photo: { value: textures[0] },
        depthMap: { value: textures[1] },
        aim: { value: new Vector2() },
        swing: { value: 0 },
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
    function follow(e: PointerEvent) {
      const box = host.getBoundingClientRect();
      state.target.set(
        (2 * (e.clientX - box.left)) / box.width - 1,
        1 - (2 * (e.clientY - box.top)) / box.height,
      );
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
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", follow);
    host.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", follow);
      host.removeEventListener("pointerleave", leave);
    };
  }, [host, invalidate, state]);
  useFrame((_, delta) => {
    if (canvas.hidden || canvas.parentElement !== host) return;
    const { aim, swing } = state.uniforms;
    const dt = Math.min(delta, 0.05);
    aim.value.lerp(state.target, 1 - Math.exp(-9 * dt));
    const equilibrium = aim.value.x * 0.024;
    state.speed +=
      (-13 * Math.sin(swing.value - equilibrium) - 3 * state.speed) * dt;
    swing.value = Math.max(
      -0.047,
      Math.min(0.047, swing.value + state.speed * dt),
    );
    const moving =
      Math.abs(state.speed) +
        Math.abs(swing.value - equilibrium) +
        aim.value.distanceTo(state.target) >
      0.001;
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
