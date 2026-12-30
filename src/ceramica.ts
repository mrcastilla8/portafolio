import {
  Group,
  Mesh,
  MeshStandardMaterial,
  Texture,
  RepeatWrapping,
  EquirectangularReflectionMapping,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

export async function loadCeramic(slug: string, signal: AbortSignal) {
  const response = await fetch("/esculturas/" + slug + ".glb", { signal });
  if (!response.ok) throw Error("Escultura no disponible");
  const gltf = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(await response.arrayBuffer(), "");
  return ceramic(gltf.scene);
}

function ceramic(root: Group) {
  const materials = new Set<MeshStandardMaterial>();
  const textures = new Set<Texture>();
  let disposed = false;
  async function illuminate(renderer: WebGLRenderer) {
    const loader = new KTX2Loader()
      .setTranscoderPath(
        import.meta.env.DEV
          ? "/node_modules/three/examples/jsm/libs/basis/"
          : "",
      )
      .setWorkerLimit(1)
      .detectSupport(renderer);
    const studio = new HDRLoader();
    const base = "/esculturas/";
    function keep(t: Texture) {
      if (disposed) t.dispose();
      else textures.add(t);
      return t;
    }
    async function maps(name: string) {
      const pair = await Promise.allSettled(
        ["tono", "normal"].map((type) =>
          loader.loadAsync(base + name + "-" + type + ".ktx2").then(keep),
        ),
      );
      const [tone, normal] = pair;
      if (tone.status === "rejected" || normal.status === "rejected") return;
      for (const map of [tone.value, normal.value]) {
        map.wrapS = map.wrapT = RepeatWrapping;
        map.repeat.setScalar(name === "algodon" ? 1.42 : 1);
        map.anisotropy = 4;
      }
      return { tone: tone.value, normal: normal.value };
    }
    try {
      const needsKnit = [...materials].some((m) => m.name === "fabric");
      const [environment, clay, knit] = await Promise.all([
        studio
          .loadAsync(base + "estudio.hdr")
          .then(keep)
          .catch(() => null),
        maps("arcilla"),
        needsKnit ? maps("algodon") : undefined,
      ]);
      if (disposed) return;
      if (environment) environment.mapping = EquirectangularReflectionMapping;
      for (const mat of materials) {
        const fabric = mat.name === "fabric";
        const tile = fabric ? knit : clay;
        mat.envMap = environment;
        mat.envMapIntensity = 0.41;
        if (tile) {
          mat.map = mat.roughnessMap = tile.tone;
          mat.normalMap = tile.normal;
          mat.normalScale.setScalar(fabric ? 0.47 : 0.49);
        }
        mat.needsUpdate = true;
      }
      return {
        maps: !!clay && (!needsKnit || !!knit),
        environment: !!environment,
      };
    } finally {
      loader.dispose();
    }
  }
  const updates: ((e: number, t: number, s: number) => void)[] = [];
  const parts = root.children;

  for (const g of parts) {
    const name = g.name;
    const i = Number(name.match(/\d+/)?.[0] ?? 0);
    const index = name.startsWith("wave")
      ? Number(name[4])
      : name.startsWith("panel") ||
          name.startsWith("tag") ||
          name.startsWith("cord") ||
          name.startsWith("product")
        ? i
        : /^(phone|coil|branches|doc|basket|flow)/.test(name)
          ? 1
          : /^(routes|lens|coin|bow|chart)/.test(name)
            ? 2
            : 0;
    g.userData = { index, z: g.position.z };
    g.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.userData.index = index;
      o.castShadow = o.receiveShadow = true;
      if (o.material instanceof MeshStandardMaterial) materials.add(o.material);
    });
    const x = g.position.x,
      y = g.position.y,
      angle = g.rotation.z;
    if (name.startsWith("wave")) {
      const j = Number(name.split("x")[1]) - 12;
      updates.push((e, t, s) => {
        g.scale.y *=
          0.13 +
          0.87 *
            Math.min(1, Math.max(0, e * 4 - index - 0.45 - j * 0.055)) *
            (0.91 + 0.09 * Math.cos(t * 2 - j * 0.45)) *
            (s < 0 || s === index ? 1 : 0.38);
      });
    } else if (name === "phone")
      updates.push((e, t) => {
        g.rotation.z = angle + 0.034 * Math.sin(t);
        g.position.y = y + 0.6 * (1 - e);
      });
    else if (name.startsWith("bead"))
      updates.push((e, t) => {
        g.position.x = x + 0.052 * Math.sin(t);
      });
    else if (name === "coil")
      updates.push((e, t) => {
        g.scale.y *= 0.97 + 0.03 * Math.cos(t * 2);
      });
    else if (name === "lens")
      updates.push((e, t, s) => {
        g.position.x = x + 0.139 * Math.sin(t * 0.75);
        g.position.y = s === 2 ? 0.61 : y;
      });
    else if (name.startsWith("branches"))
      updates.push((e) => {
        g.scale.y = 0.25 + 0.75 * e;
      });
    else if (name.startsWith("doc"))
      updates.push((e) => {
        // El punto de unión coincide con el extremo de la rama en cada fotograma.
        const growth = 0.25 + 0.75 * e;
        g.position.y = -1.32 + (y + 1.32) * growth;
        g.scale.y = growth;
      });
    else if (name === "book")
      updates.push((e, _t, s) => {
        g.rotation.x = 0.31 + 0.18 * (1 - e) + (s === 0 ? 0.055 : 0);
      });
    else if (name.startsWith("flow"))
      updates.push((e, t) => {
        g.scale.y *= 0.62 + 0.38 * e + 0.012 * Math.sin(t + i);
      });
    else if (name.startsWith("tag") || name.startsWith("cord"))
      updates.push((e, t) => {
        if (name.startsWith("tag")) {
          g.position.x = x * e;
          g.rotation.z = angle + 0.019 * Math.sin(t + i);
        } else g.scale.x *= e;
      });
    else if (/^(product|basket|bow|coin)/.test(name))
      updates.push((e, _t, s) => {
        const f = s < 0 ? e : s === 2 ? 1 : 0;
        if (name === "bow") g.scale.multiplyScalar(f);
        else if (name.startsWith("coin")) {
          g.position.x = (i < 2 ? -1.25 : 1.25) * (1 - f);
          g.position.y = -1.52 + ((i % 2) * (1 - f) + i * f) * 0.179;
          if (i === 3) g.scale.multiplyScalar(1 - f);
        } else g.position.x = Math.sign(x) * (1.25 - 0.35 * f);
      });
  }

  return {
    root,
    parts,
    illuminate,
    updates,
    dispose() {
      disposed = true;
      textures.forEach((t) => t.dispose());
      root.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
    },
  };
}
