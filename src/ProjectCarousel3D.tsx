import { useEffect, useRef } from "react";
import { extend, createRoot, useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  TextureLoader,
  SRGBColorSpace,
  type Texture,
  MathUtils,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { projects } from "./content";
import type { Motion } from "./Carousel";

import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  BoxGeometry,
  PlaneGeometry,
} from "three";
extend({
  Group,
  AmbientLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  BoxGeometry,
  PlaneGeometry,
});
const Rounded = extend(RoundedBoxGeometry);
type Props = {
  canvas: HTMLCanvasElement;
  motion: Motion;
  visible: boolean;
  fail: () => void;
};
function Screens({
  motion,
  textures,
  canvas,
}: {
  motion: Motion;
  textures: Texture[];
  canvas: HTMLCanvasElement;
}) {
  const groups = useRef<Group[]>([]);
  const value = useRef({ pos: motion.target, v: 0, x: 0, y: 0 });
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    motion.wake = () => {
      if (!canvas.hidden) invalidate();
    };
    return () => {
      motion.wake = () => {};
    };
  }, [motion, invalidate, canvas]);
  useFrame(({ viewport }, delta) => {
    if (canvas.hidden) return;
    const s = value.current;
    const dt = Math.min(delta, 0.045);
    if (Math.abs(s.pos - motion.target) > 2.5) {
      s.pos +=
        textures.length * Math.round((motion.target - s.pos) / textures.length);
      s.v = 0;
    }
    // Subpasos para que un fotograma lento no desestabilice el resorte.
    const steps = Math.ceil(dt * 120) || 1;
    for (let i = 0; i < steps; i++) {
      s.v += ((235 * (motion.target - s.pos) - 22 * s.v) * dt) / steps;
      s.pos += (s.v * dt) / steps;
    }
    s.x = MathUtils.damp(s.x, motion.x, 12, dt);
    s.y = MathUtils.damp(s.y, motion.y, 12, dt);
    const moving =
      Math.abs(s.v) +
        Math.abs(s.pos - motion.target) +
        Math.abs(s.x - motion.x) +
        Math.abs(s.y - motion.y) >
      0.001;
    if (!moving)
      Object.assign(s, { pos: motion.target, v: 0, x: motion.x, y: motion.y });
    const narrow = viewport.aspect < 1.5;
    const scale = Math.min(
      viewport.width / (narrow ? 7.8 : 10.35),
      viewport.height / 6,
    );
    groups.current.forEach((g, i) => {
      const n = textures.length;
      const d = i - s.pos - n * Math.round((i - s.pos) / n);
      const distance = Math.abs(d);
      g.visible = distance < 1.55;
      g.scale.setScalar(scale);
      g.position.set(
        (d * (narrow ? 9.8 : 7.75) + s.x * 0.16) * scale,
        -0.05,
        -distance * 1.65 * scale,
      );
      g.rotation.set(
        0.035 + s.y * 0.12,
        -d * 0.56 + s.x * 0.21 - 0.035,
        -d * 0.045,
      );
    });
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    canvas.dataset.moving = String(moving);
    if (moving) invalidate();
  });
  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[-4, 6, 7]} intensity={2.2} />
      {textures.map((t, i) => (
        <group
          key={t.uuid}
          ref={(g) => {
            if (g) groups.current[i] = g;
          }}
        >
          <mesh>
            <Rounded args={[7, 5.24, 0.36, 3, 0.18]} />
            <meshStandardMaterial
              color="#415477"
              roughness={0.36}
              metalness={0.22}
            />
          </mesh>
          <mesh position-z={0.175}>
            <boxGeometry args={[6.76, 5.02, 0.035]} />
            <meshBasicMaterial color="#11223f" />
          </mesh>
          <mesh position-z={0.2}>
            <planeGeometry
              args={[
                6.58,
                (6.58 * projects[i].image.height) / projects[i].image.width,
              ]}
            />
            <meshBasicMaterial map={t} toneMapped={false} />
          </mesh>
          <mesh position={[0, -2.53, 0.19]}>
            <boxGeometry args={[0.4, 0.04, 0.016]} />
            <meshBasicMaterial color="#ffda73" />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function ProjectCarousel3D({
  canvas,
  motion,
  visible,
  fail,
}: Props) {
  const failRef = useRef(fail);
  failRef.current = fail;
  useEffect(() => {
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!context) {
      failRef.current();
      return;
    }
    const root = createRoot(canvas);
    let disposed = false;
    const error = () => {
      if (!disposed) failRef.current();
    };
    canvas.addEventListener("webglcontextlost", error);
    const loader = new TextureLoader();
    const textures = projects.map((p) =>
      loader.load(
        "/proyectos/" + p.slug + "-800.webp",
        () => {
          if (disposed || !textures.every((t) => t.image)) return;
          root.render(
            <Screens motion={motion} textures={textures} canvas={canvas} />,
          );
        },
        undefined,
        error,
      ),
    );
    textures.forEach((t) => {
      t.colorSpace = SRGBColorSpace;
    });
    function resize() {
      const { clientWidth: width, clientHeight: height } =
        canvas.parentElement!;
      if (!width || !height) return;
      root
        .configure({
          gl: { context: context!, alpha: true, antialias: true },
          camera: { position: [0, 0, 12], fov: 29 },
          size: { width, height, top: 0, left: 0 },
          dpr: Math.min(devicePixelRatio, width < 500 ? 1.25 : 1.5),
          frameloop: "demand",
        })
        .catch(error);
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement!);
    return () => {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", error);
      root.unmount();
      textures.forEach((t) => t.dispose());
    };
  }, [motion, canvas]);
  useEffect(() => {
    if (visible) motion.wake();
  }, [visible, motion]);
  return <></>;
}
