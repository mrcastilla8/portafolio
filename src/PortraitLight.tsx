import { useMemo, useRef } from "react";
import { extend, useFrame } from "@react-three/fiber";
import { ShaderMaterial, type Texture } from "three";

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
    vec3 light = normalize(vec3(x, .09, .63 - .26 * z));
    vec3 halfway = normalize(light + vec3(0., 0., 1.));
    float diffuse = max(dot(normal, light), 0.);
    float gloss = 1. - roughness;
    float highlight = pow(max(dot(normal, halfway), 0.), mix(6., 105., gloss * gloss));
    float specular = reflectance * (.12 + .72 * gloss) * highlight;
    float beam = exp(-26. * x * x) * smoothstep(.04, .42, z);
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
  }), [textures]);

  useFrame(({ invalidate }) => {
    if (canvas.hidden || canvas.parentElement !== host || host.dataset.lit) return;
    const now = performance.now();
    start.current ??= now;
    const progress = (now - start.current) / 1650;
    material.current.uniforms.progress.value = progress;
    canvas.dataset.ready = "true";
    canvas.dataset.moving = String(progress < 1);
    if (progress < 1) invalidate();
    else host.dataset.lit = "true";
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <LightMaterial ref={material} transparent uniforms={uniforms}
        vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

