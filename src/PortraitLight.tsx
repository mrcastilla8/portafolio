import { useEffect, useMemo, useRef } from "react";
import { extend, useFrame, useThree } from "@react-three/fiber";
import { ShaderMaterial, Vector3, type Texture } from "three";

const LightMaterial = extend(ShaderMaterial);

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

const fragmentShader = `
  uniform sampler2D depthMap, albedoMap, normalMap, roughnessMap, specularMap;
  uniform float progress;
  uniform vec3 pointer;
  varying vec2 vUv;

  void main() {
    // Solo profundidad conserva el alto completo. Los otros mapas ya
    // usan el recorte superior 5:8, fuera de la marca inferior de Gemini.
    vec2 depthUv = vec2(vUv.x, 1. - (1. - vUv.y) * 1024. / 1138.);
    float z = texture2D(depthMap, depthUv).r;
    vec3 base = texture2D(albedoMap, vUv).rgb;
    vec3 normal = normalize(texture2D(normalMap, vUv).xyz * 2. - 1.);
    float roughness = texture2D(roughnessMap, vUv).r;
    float reflectance = texture2D(specularMap, vUv).r;

    float x = mix(-.5, 1.5, progress) - vUv.x + .24 * (vUv.y - .5);
    vec2 offset = (pointer.xy - vUv) * vec2(1., 1.6);
    float spot = pointer.z * exp(-8. * dot(offset, offset));
    float sweep = (1. - step(1., progress)) * exp(-26. * x * x);
    float weight = spot / max(.0001, sweep + spot);
    vec2 direction = mix(vec2(x, .09), offset, weight);
    vec3 light = normalize(vec3(direction, .63 - .26 * z));
    vec3 halfway = normalize(light + vec3(0., 0., 1.));
    float diffuse = max(dot(normal, light), 0.);
    float gloss = 1. - roughness;
    float highlight = pow(max(dot(normal, halfway), 0.), mix(6., 105., gloss * gloss));
    float specular = reflectance * (.12 + .72 * gloss) * highlight;
    float beam = (sweep + spot * (1. - sweep)) * smoothstep(.04, .42, z);
    float fill = diffuse * (.09 + .24 * sqrt(dot(base, vec3(.21, .72, .07))));
    vec3 tint = mix(vec3(1., .92, .79), vec3(1.), specular / max(.001, fill + specular));
    gl_FragColor = vec4(tint, beam * min(.72, fill + specular));
  }
`;

export function PortraitLight({ textures, canvas, host }: {
  textures: Texture[];
  canvas: HTMLCanvasElement;
  host: HTMLElement;
}) {
  const material = useRef<ShaderMaterial>(null!);
  const start = useRef<number | null>(null);
  const uniforms = useMemo(() => ({
    depthMap: { value: textures[0] },
    albedoMap: { value: textures[1] },
    normalMap: { value: textures[2] },
    roughnessMap: { value: textures[3] },
    specularMap: { value: textures[4] },
    progress: { value: 0 },
    pointer: { value: new Vector3(.5, .6, 0) },
  }), [textures]);

  const invalidate = useThree((state) => state.invalidate);
  const target = useMemo(() => new Vector3(.5, .6, 0), []);

  useEffect(() => {
    function follow(event: PointerEvent) {
      if (event.pointerType === "touch" || canvas.hidden) return;
      const rect = host.getBoundingClientRect();
      target.set(
        (event.clientX - rect.left) / rect.width,
        (rect.bottom - event.clientY) / rect.height,
        1,
      );
      invalidate();
    }
    function leave() {
      target.z = 0;
      invalidate();
    }
    host.addEventListener("pointerenter", follow);
    host.addEventListener("pointermove", follow);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    return () => {
      host.removeEventListener("pointerenter", follow);
      host.removeEventListener("pointermove", follow);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      delete canvas.dataset.hover;
    };
  }, [canvas, host, invalidate, target]);

  useFrame((_, delta) => {
    if (canvas.hidden || canvas.parentElement !== host) return;
    const now = performance.now();
    start.current ??= now;
    const progress = host.dataset.lit ? 1 : Math.min(1, (now - start.current) / 1650);
    if (progress === 1) host.dataset.lit = "true";
    const values = material.current.uniforms;
    values.progress.value = progress;
    const pointer: Vector3 = values.pointer.value;
    if (!pointer.z && target.z) pointer.set(target.x, target.y, 0);
    pointer.lerp(target, 1 - Math.exp(-13 * Math.min(delta, .05)));
    const settling = pointer.distanceToSquared(target) > 0.000001;
    if (!settling) pointer.copy(target);
    if (pointer.z) canvas.dataset.hover = "true";
    else delete canvas.dataset.hover;
    canvas.dataset.ready = "true";
    const moving = progress < 1 || settling;
    canvas.dataset.moving = String(moving);
    if (moving) invalidate();
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <LightMaterial ref={material} transparent uniforms={uniforms}
        vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

