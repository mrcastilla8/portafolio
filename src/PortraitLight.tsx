import { useMemo, useRef } from "react";
import { extend, useFrame } from "@react-three/fiber";
import { ShaderMaterial, type Texture } from "three";

const LightMaterial = extend(ShaderMaterial);

const vertexShader = `
  varying vec2 vUv;
  void main() {
    // Mismo recorte superior que object-fit: cover en el marco 5:8.
    vUv = vec2(uv.x, 1. - (1. - uv.y) * (640. * 8. / (1138. * 5.)));
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

const fragmentShader = `
  uniform sampler2D depthMap;
  uniform float progress;
  varying vec2 vUv;
  float heightAt(vec2 offset) {
    return texture2D(depthMap, vUv + offset / vec2(640., 1138.)).r;
  }
  void main() {
    float z = heightAt(vec2(0.));
    vec2 dx = vec2(2., 0.);
    vec2 dy = dx.yx;
    vec3 normal = normalize(vec3(heightAt(-dx) - heightAt(dx),
                                 heightAt(-dy) - heightAt(dy), .085));
    float x = mix(-.5, 1.5, progress) - vUv.x + .24 * (vUv.y - .5);
    vec3 light = normalize(vec3(x, .15, .52 - .28 * z));
    float diffuse = max(dot(normal, light), 0.);
    float specular = pow(max(dot(normal, normalize(light + vec3(0.,0.,1.))), 0.), 22.);
    float beam = exp(-32. * x * x) * smoothstep(.04, .45, z);
    gl_FragColor = vec4(1., .93, .78, beam * (.28 * diffuse + .24 * specular));
  }
`;

export function PortraitLight({ depth, canvas, host }: {
  depth: Texture;
  canvas: HTMLCanvasElement;
  host: HTMLElement;
}) {
  const material = useRef<ShaderMaterial>(null!);
  const start = useRef<number | null>(null);
  const uniforms = useMemo(() => ({
    depthMap: { value: depth },
    progress: { value: 0 },
  }), [depth]);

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

