import { PortraitLight } from "./PortraitLight";
import { PendantScene } from "./PendantScene";
import { useEffect, useRef } from "react";
import { extend, createRoot, useFrame, useThree } from "@react-three/fiber";
import {
  CylinderGeometry,
  RingGeometry,
  Group,
  TextureLoader,
  SRGBColorSpace,
  type Texture,
  LinearFilter,
  MathUtils,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { projects, type Project } from "./content";
import type { Motion } from "./useStage";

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
  CylinderGeometry,
  RingGeometry,
  Group,
  AmbientLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  BoxGeometry,
  PlaneGeometry,
});
// Reservar el detalle para la lectura, con un límite de dos millones de píxeles.
function readingDpr(width: number, height: number) {
  return Math.min(
    devicePixelRatio,
    2,
    Math.max(1, Math.sqrt(2000000 / (width * height))),
  );
}
const Rounded = extend(RoundedBoxGeometry);
type Props = {
  artSlug?: string;
  portrait: HTMLElement | null;
  solo?: Project;
  ready: () => void;
  canvas: HTMLCanvasElement;
  motion: Motion;
  visible: boolean;
  fail: () => void;
};
function Screens({
  motion,
  textures,
  items,
  ready,
  canvas,
}: {
  motion: Motion;
  textures: Texture[];
  items: Project[];
  ready: () => void;
  canvas: HTMLCanvasElement;
}) {
  const slow = useRef(0);
  const models = useRef<Group[]>([]);
  const marker = useRef<Group>(null);
  const meshes = useRef<MeshBasicMaterial[]>([]);
  const high = useRef<{ index: number; texture: Texture } | null>(null);
  const requested = useRef(-1);
  useEffect(
    () => () => {
      requested.current = -1;
      high.current?.texture.dispose();
    },
    [],
  );
  const groups = useRef<Group[]>([]);
  const value = useRef({
    pos: motion.target,
    v: 0,
    x: 0,
    y: 0,
    z: 0,
    zoom: 1,
    fx: 0,
    fy: 0,
  });
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    motion.wake = () => {
      if (!canvas.hidden) invalidate();
    };
    return () => {
      motion.wake = () => {};
    };
  }, [motion, invalidate, canvas]);
  useFrame(({ size, camera, setDpr }, delta) => {
    if (canvas.hidden || !canvas.isConnected || !canvas.closest(".capture"))
      return;
    // Contar solo cuadros consecutivos de una animación, nunca la pausa en reposo.
    if (canvas.dataset.moving === "true" && slow.current >= 0) {
      slow.current =
        delta > 0.042 ? slow.current + 1 : Math.max(0, slow.current - 1);
      if (slow.current >= 5) {
        slow.current = -1;
        canvas.dataset.economy = "true";
        setDpr(size.width > 900 ? 0.62 : 1);
      }
    }
    const s = value.current;
    const dt = Math.min(delta, 0.09);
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
    const focus = motion.inspect ? 1 : 0;
    s.z = MathUtils.damp(s.z, focus, 9, dt);
    s.zoom = MathUtils.damp(s.zoom, motion.zoom, 12, dt);
    s.fx = MathUtils.damp(s.fx, motion.focusX, 11, dt);
    s.fy = MathUtils.damp(s.fy, motion.focusY, 11, dt);
    let moving =
      Math.abs(s.z - focus) +
        Math.abs(s.zoom - motion.zoom) +
        Math.abs(s.fx - motion.focusX) +
        Math.abs(s.fy - motion.focusY) +
        Math.abs(s.v) +
        Math.abs(s.pos - motion.target) +
        Math.abs(s.x - motion.x) +
        Math.abs(s.y - motion.y) >
      0.001;
    if (slow.current === -1 && canvas.dataset.moving !== String(moving)) {
      setDpr(
        moving
          ? size.width > 900
            ? 0.62
            : 1
          : readingDpr(size.width, size.height),
      );
    }
    if (!moving)
      Object.assign(s, { pos: motion.target, v: 0, x: motion.x, y: motion.y });
    const aspect = size.width / size.height;
    const unit = 2 * Math.tan((27 * Math.PI) / 360);
    const narrow = aspect < 1.45;
    const scale =
      12 *
      unit *
      Math.min(aspect / (narrow ? 7.48 + s.z * 0.43 : 10.05), 1 / 6.03);
    const technical = motion.mode !== 0;
    const distance = 12 - (technical ? 0 : s.z * 0.65);
    camera.position.z = distance;
    const selected =
      ((Math.round(s.pos) % items.length) + items.length) % items.length;
    if (
      !moving &&
      !technical &&
      requested.current !== selected &&
      (motion.inspect || size.width * devicePixelRatio >= 760)
    ) {
      requested.current = selected;
      new TextureLoader().load(
        "/proyectos/" + items[selected].slug + ".webp",
        (texture) => {
          if (requested.current !== selected || !meshes.current[selected]) {
            texture.dispose();
            return;
          }
          texture.colorSpace = SRGBColorSpace;
          texture.minFilter = LinearFilter;
          texture.generateMipmaps = false;
          if (high.current) {
            meshes.current[high.current.index].map =
              textures[high.current.index];
            high.current.texture.dispose();
          }
          high.current = { index: selected, texture };
          meshes.current[selected].map = texture;
          motion.wake();
        },
        undefined,
        () => {
          /* Se conserva la textura ligera. */
        },
      );
    }
    groups.current.forEach((g, i) => {
      const d =
        i - s.pos - items.length * Math.round((i - s.pos) / items.length);
      const side = Math.abs(d);
      const k = scale * s.zoom;
      const imageH = (6.58 * items[i].image.height) / items[i].image.width;
      const limitX = Math.max(
        0,
        (6.58 * k - aspect * unit * distance) / 2 + 0.2,
      );
      const limitY = Math.max(0, (imageH * k - unit * distance) / 2 + 0.2);
      const panX = MathUtils.clamp(-s.fx * 6.58 * k, -limitX, limitX);
      const panY = MathUtils.clamp(s.fy * imageH * k, -limitY, limitY);
      g.visible = !technical && side < 1.55;
      g.scale.setScalar(k);
      g.position.set(
        d *
          (narrow ? 10 : 7.6 + Math.max(0, aspect - 1.75) * 3) *
          scale *
          (1 + s.z * 0.65) +
          panX +
          s.x * 0.08,
        panY,
        -side * 1.8 * scale + s.z * 0.28,
      );
      g.rotation.set(
        0.028 * (1 - s.z) + s.y * (0.12 + 0.14 * s.z),
        -d * 0.58 + s.x * (0.16 + 0.24 * s.z) - 0.025 * (1 - s.z),
        -d * 0.038,
      );
      if (marker.current) {
        marker.current.visible =
          !technical && motion.inspect && !!(motion.focusX || motion.focusY);
        marker.current.position.set(s.fx * 6.58, -s.fy * imageH, 0.214);
      }
    });
    // Proyectar cada modelo en el espacio reservado por su etiqueta, incluso al cambiar el ancho.
    const area = technical ? canvas.getBoundingClientRect() : null;
    const labels = technical
      ? canvas.closest(".stage")!.querySelectorAll<HTMLElement>(".model-slot")
      : null;
    canvas.toggleAttribute("data-diagram", !!labels?.length && !!area?.height);
    models.current.forEach((g, i) => {
      g.visible = technical;
      if (!area || !labels?.[i]) return;
      const b = labels[i].getBoundingClientRect();
      const selected = i === motion.node;
      const target = selected ? 1 : 0;
      const lift = MathUtils.damp(g.position.z, target, 11, dt);
      if (Math.abs(lift - target) > 0.004) moving = true;
      const ratio = ((distance - lift) * unit) / area.height;
      g.position.set(
        (b.left + b.width / 2 - area.left - area.width / 2) * ratio,
        (area.height / 2 - b.top + area.top - b.height / 2) * ratio,
        lift,
      );
      // Compensar la perspectiva en los extremos del diagrama.
      g.lookAt(camera.position);
      g.rotateX(0.42);
      g.rotateY(-0.55 + lift * 0.28);
      g.scale.setScalar(b.width * ratio * (0.61 + lift * 0.07));
    });
    if (!canvas.dataset.ready) {
      canvas.dataset.ready = "true";
      ready();
    }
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
                (6.58 * items[i].image.height) / items[i].image.width,
              ]}
            />
            <meshBasicMaterial
              ref={(v) => {
                if (v) meshes.current[i] = v;
              }}
              map={t}
              toneMapped={false}
            />
          </mesh>
          {items.length === 1 && (
            <group ref={marker} visible={false}>
              <mesh>
                <ringGeometry args={[0.095, 0.135, 32]} />
                <meshBasicMaterial color="#a2422f" />
              </mesh>
              <mesh position-z={0.002}>
                <ringGeometry args={[0.076, 0.095, 32]} />
                <meshBasicMaterial color="#f8d446" />
              </mesh>
            </group>
          )}
          <mesh position={[0, -2.53, 0.19]}>
            <boxGeometry args={[0.4, 0.04, 0.016]} />
            <meshBasicMaterial color="#ffda73" />
          </mesh>
        </group>
      ))}
      {items.length === 1 &&
        items[0].diagram.flat().map((node, i) => (
          <group
            key={node.name}
            ref={(g) => {
              if (g) models.current[i] = g;
            }}
            visible={false}
          >
            <ModuleModel model={node.model} />
          </group>
        ))}
    </>
  );
}

export default function ProjectCarousel3D({
  canvas,
  motion,
  visible,
  artSlug,
  portrait,
  fail,
  solo,
  ready,
}: Props) {
  const callbacks = useRef({ fail, ready });
  callbacks.current = { fail, ready };
  const renderer = useRef<ReturnType<typeof createRoot> | null>(null);
  const queue = useRef<ReturnType<
    typeof import("./ceramica").ceramicQueue
  > | null>(null);
  useEffect(() => {
    const root = createRoot(canvas);
    renderer.current = root;
    const lost = () => callbacks.current.fail();
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      queue.current?.clear();
      root.unmount();
      renderer.current = null;
    };
  }, [canvas]);

  useEffect(() => {
    const root = renderer.current!;
    const host = portrait ?? canvas.parentElement;
    if (!host) return;
    let disposed = false;
    let mounted = false;
    delete canvas.dataset.ready;
    delete canvas.dataset.moving;
    delete canvas.dataset.diagram;
    const error = () => {
      if (disposed) return;
      if (portrait?.classList.contains("profile-photo"))
        portrait.dataset.lit = "true";
      if (!portrait) callbacks.current.fail();
    };
    async function resize() {
      if (disposed || !host) return;
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) return;
      await root.configure({
        gl: {
          context: canvas.getContext("webgl2")!,
          alpha: true,
          antialias: true,
        },
        camera: { position: [0, 0, 12], fov: 27 },
        size: { width, height, top: 0, left: 0 },
        dpr: portrait
          ? Math.min(devicePixelRatio, 1.5)
          : readingDpr(width, height),
        frameloop: "demand",
      });
    }
    const observer = new ResizeObserver(() => void resize().catch(error));
    observer.observe(host);
    if (artSlug && portrait) {
      const request = new AbortController();
      Promise.all([resize(), import("./GalleryScene")])
        .then(async ([, module]) => {
          if (disposed) return;
          const buffer = (queue.current ??= module.ceramicQueue());
          const model = await buffer.take(artSlug, request.signal);
          if (disposed) {
            model.dispose();
            return;
          }
          mounted = true;
          root.render(
            <module.GalleryScene
              queue={buffer}
              model={model}
              key={artSlug}
              canvas={canvas}
              host={portrait}
              slug={artSlug}
            />,
          );
        })
        .catch(() => {
          if (!disposed) callbacks.current.fail();
        });
      return () => {
        disposed = true;
        request.abort();
        observer.disconnect();
        if (mounted && renderer.current) root.render(null);
      };
    }
    queue.current?.clear();
    const loader = new TextureLoader();
    const items = solo ? [solo] : projects;
    const photo = portrait?.classList.contains("profile-photo");
    const paths = photo
      ? [
          "/marco-profundidad.webp",
          "/marco-albedo.webp",
          "/marco-normal.webp",
          "/marco-rugosidad.webp",
          "/marco-especular.webp",
          "/marco-castilla.webp",
          "/marco-oclusion.webp",
          "/marco-dispersion.webp",
          "/marco-zonas.webp",
          "/marco-micro.webp",
        ]
      : portrait
        ? ["/marco.webp", "/relieve.webp"]
        : items.map((p) => "/proyectos/" + p.slug + "-800.webp");
    const textures = paths.map((path) =>
      loader.load(
        path,
        () => {
          if (disposed || !textures.every((t) => t.image)) return;
          resize()
            .then(() => {
              if (disposed) return;
              mounted = true;
              root.render(
                photo && portrait ? (
                  <PortraitLight
                    host={portrait}
                    canvas={canvas}
                    textures={textures}
                  />
                ) : portrait ? (
                  <PendantScene
                    host={portrait}
                    textures={textures}
                    canvas={canvas}
                  />
                ) : (
                  <Screens
                    items={items}
                    ready={() => callbacks.current.ready()}
                    motion={motion}
                    textures={textures}
                    canvas={canvas}
                  />
                ),
              );
            })
            .catch(error);
        },
        undefined,
        error,
      ),
    );
    textures.forEach((t, i) => {
      if (photo ? i === 1 || i === 5 : !portrait || !i)
        t.colorSpace = SRGBColorSpace;
    });
    return () => {
      disposed = true;
      observer.disconnect();
      if (mounted && renderer.current) root.render(null);
      textures.forEach((t) => t.dispose());
    };
  }, [motion, canvas, portrait, solo, artSlug]);
  useEffect(() => {
    if (visible) motion.wake();
  }, [visible, motion]);
  return null;
}

function ModuleModel({
  model,
}: {
  model: import("./content").ComponentNode["model"];
}) {
  const shell = "#f0d8b7",
    edge = "#db6041",
    ink = "#19365b";
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    return (
      <mesh position={[x, y, z]}>
        <Rounded args={[w, h, d, 1, 0.025]} />
        <meshStandardMaterial color={color} />
      </mesh>
    );
  }
  switch (model) {
    case "storage":
      return [-1, 0, 1].map((i) => (
        <mesh key={i} position-y={i * 0.29}>
          <cylinderGeometry args={[0.46, 0.46, 0.24, 32]} />
          <meshStandardMaterial color={i === 0 ? edge : shell} />
        </mesh>
      ));
    case "screen":
      return (
        <>
          {block(0, 0.09, 0, 1.1, 0.74, 0.15, shell)}
          {block(0, 0.09, 0.08, 0.94, 0.58, 0.02, ink)}
          {block(-0.12, 0.19, 0.1, 0.54, 0.07, 0.02, edge)}
          {block(-0.21, 0.02, 0.1, 0.36, 0.06, 0.02, shell)}
          {block(0, -0.33, 0, 0.15, 0.22, 0.12, shell)}
          {block(0, -0.44, 0, 0.57, 0.07, 0.32, edge)}
        </>
      );
    case "bars":
    case "wave": {
      const wave = model === "wave";
      return (wave ? [0.32, 0.65, 1, 0.5, 0.24] : [0.42, 0.96, 0.7]).map(
        (h, i) => (
          <group key={i}>
            {block(
              wave ? (i - 2) * 0.23 : (i - 1) * 0.36,
              wave ? 0 : (h - 1) / 2,
              0,
              wave ? 0.14 : 0.28,
              h,
              0.3,
              i === 1 ? edge : shell,
            )}
          </group>
        ),
      );
    }
    case "files":
      return (
        <>
          {block(-0.08, 0.05, -0.13, 0.75, 0.94, 0.09, edge)}
          {block(0.06, -0.04, 0.07, 0.75, 0.94, 0.09, shell)}
          {[0.18, 0, -0.18].map((y) => (
            <group key={y}>{block(0.06, y, 0.12, 0.5, 0.06, 0.025, ink)}</group>
          ))}
        </>
      );
    default:
      return [-1, 0, 1].map((i) => (
        <group key={i} position-y={i * 0.32}>
          {block(
            0,
            0,
            0,
            0.94,
            model === "stack" ? 0.12 : 0.25,
            0.73,
            i === 0 ? edge : shell,
          )}
          {model === "server" && block(-0.29, 0, 0.37, 0.14, 0.08, 0.025, ink)}
        </group>
      ));
  }
}
