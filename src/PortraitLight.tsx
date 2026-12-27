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
  uniform sampler2D photoMap, aoMap, scatterMap, zonesMap, microMap;
  uniform float progress;
  uniform vec3 pointer;
  varying vec2 vUv;

  // La montura fina produce sombras discontinuas entre pasos del rayo.
  // Filtrar su relieve, manteniendo la nariz y el resto de la cara nítidos.
  float shadowDepth(vec2 uv, float lod) {
    float depth = textureLod(depthMap, uv, lod).r;
    if (uv.y < .54 || uv.y > .71) return depth;
    vec2 maskUv = vec2(uv.x, 1. - (1. - uv.y) * 1138. / 1024.);
    vec3 zone = textureLod(zonesMap, maskUv, 3.).rgb;
    float rim = smoothstep(.03, .24, min(zone.g, zone.b));
    return mix(depth, textureLod(depthMap, uv, 4.).r, rim);
  }

  // Se recorre el relieve hacia el sol, con sesgo para evitar autosombra plana.
  float visibility(vec2 uv, float z, vec3 sun) {
    float obstruction = 0.;
    for (int i = 1; i <= 16; i++) {
      float t = float(i) / 16.;
      float distanceToLight = .18 * t * t;
      vec2 sampleUv = uv + sun.xy * distanceToLight * vec2(1., 640. / 1138.);
      float ray = z + distanceToLight * sun.z / .22;
      obstruction = max(obstruction, shadowDepth(sampleUv, 1. + 2. * t) - ray);
    }
    return 1. - smoothstep(.018, .048, obstruction);
  }

  float ggx(vec3 n, vec3 l, float roughness, float specular) {
    vec3 h = normalize(l + vec3(0., 0., 1.));
    float nh = max(dot(n, h), 0.);
    float nl = max(dot(n, l), 0.);
    float nv = max(n.z, .001);
    float a2 = pow(max(.25, roughness), 4.);
    float d = a2 / (3.14159 * pow(nh * nh * (a2 - 1.) + 1., 2.));
    float k = pow(roughness + 1., 2.) / 8.;
    float f = mix(.09 * specular, 1., pow(1. - h.z, 5.));
    return min(1.6, d * f / (4. * mix(k, 1., nl) * mix(k, 1., nv)));
  }

  // Tolerancia a la compresión y al filtrado de los bordes de la máscara.
  float region(vec3 label, vec3 reference) {
    return 1. - smoothstep(.10, .40, distance(label, reference));
  }

  // Comprimir solo las altas luces para conservar el contraste de la foto.
  vec3 highlights(vec3 c) {
    vec3 excess = max(c - .72, 0.);
    return min(c, .72) + excess / (1. + excess / .28);
  }

  void main() {
    // La foto y la profundidad conservan el alto completo. Los otros mapas ya
    // usan el recorte superior 5:8, fuera de la marca inferior de Gemini.
    vec2 depthUv = vec2(vUv.x, 1. - (1. - vUv.y) * 1024. / 1138.);
    float z = texture2D(depthMap, depthUv).r;
    vec3 base = texture2D(albedoMap, vUv).rgb;
    vec3 normal = normalize(texture2D(normalMap, vUv).xyz * 2. - 1.);
    float roughness = texture2D(roughnessMap, vUv).r;
    float reflectance = texture2D(specularMap, vUv).r;

    vec3 photo = texture2D(photoMap, depthUv).rgb;
    vec3 label = texture2D(zonesMap, vUv).rgb;
    float skin = region(label, vec3(1., .5, 0.));
    float frame = region(label, vec3(0., 1., 1.));
    float eyes = region(label, vec3(1., 0., 0.));
    float lips = region(label, vec3(1., 0., .5));
    float ao = texture2D(aoMap, vUv).r;
    vec3 scatter = texture2D(scatterMap, vUv).rgb;

    // El mapa fino también contiene volumen facial. Aislar el detalle local.
    vec2 micro = texture2D(microMap, vUv).xy - textureLod(microMap, vUv, 3.).xy;
    normal = normalize(normal + vec3(micro * skin * 1.3, 0.));
    roughness = mix(roughness, max(roughness, .62), skin);
    vec2 aim = (pointer.xy - vec2(.5, .57)) * vec2(2.8, 3.);
    vec2 sweep = vec2(mix(-.95, .95, progress), .48);
    vec3 sun = normalize(vec3(mix(sweep, aim, pointer.z), .62));
    float edge = vUv.x - .46 * (vUv.y - .5) - mix(-.62, 1.62, progress);
    float slit = 1. - smoothstep(.25, .28, abs(edge));
    float windowLight = mix(slit, 1., pointer.z);
    float direct = windowLight * visibility(depthUv, shadowDepth(depthUv, 0.), sun);
    float diffuse = max(dot(normal, sun), 0.);
    float gloss = .10 + .65 * frame + .26 * eyes + .12 * lips;
    float glint = gloss * ggx(normal, sun, roughness, reflectance);
    vec3 ambient = photo * vec3(.32, .36, .43) * mix(.80, 1., ao);
    vec3 surface = mix(photo, base, .055);
    vec3 sunlight = vec3(1.28, 1.12, .95) * (surface + glint);
    // Difusión cálida aproximada en el límite entre luz y sombra.
    float wrap = smoothstep(-.32, .35, dot(normal, sun)) * (1. - direct * diffuse);
    vec3 bounce = photo * scatter * skin * windowLight * wrap * .23;
    vec3 color = highlights(ambient + direct * diffuse * sunlight + bounce);
    float entrance = 1. - smoothstep(.76, 1., progress);
    float strength = mix(entrance, 1., pointer.z) * smoothstep(.035, .24, z);
    gl_FragColor = vec4(color, .91 * strength);
    #include <colorspace_fragment>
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
    photoMap: { value: textures[5] },
    aoMap: { value: textures[6] },
    scatterMap: { value: textures[7] },
    zonesMap: { value: textures[8] },
    microMap: { value: textures[9] },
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
    const progress = host.dataset.lit ? 1 : Math.min(1, (now - start.current) / 2100);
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

