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

export async function loadCeramic(
  slug: string,
  signal: AbortSignal,
  priority: RequestPriority = "auto",
) {
  const response = await fetch("/esculturas/" + slug + ".glb", {
    signal,
    priority,
  });
  if (!response.ok) throw Error("Escultura no disponible");
  const gltf = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(await response.arrayBuffer(), "");
  return ceramic(gltf.scene);
}

// Un solo modelo en espera por visor. Su reloj de entrada aún no existe.
export function ceramicQueue() {
  type Model = Awaited<ReturnType<typeof loadCeramic>>;
  let next:
    | { slug: string; request: AbortController; model: Promise<Model | null> }
    | undefined;
  function clear() {
    if (!next) return;
    next.request.abort();
    void next.model.then((model) => model?.dispose());
    next = undefined;
  }
  return {
    clear,
    prepare(slug: string, gl: WebGLRenderer) {
      if (next?.slug === slug) return;
      clear();
      const request = new AbortController();
      const model = loadCeramic(slug, request.signal, "low")
        .then((value) => {
          if (!request.signal.aborted)
            void value.illuminate(gl).catch(() => {});
          return value;
        })
        .catch(() => null);
      next = { slug, request, model };
    },
    async take(slug: string, signal: AbortSignal) {
      if (next?.slug === slug) {
        const pending = next;
        next = undefined;
        const abort = () => pending.request.abort();
        signal.addEventListener("abort", abort, { once: true });
        const model = await pending.model;
        signal.removeEventListener("abort", abort);
        if (model) return model;
      } else clear();
      signal.throwIfAborted();
      return loadCeramic(slug, signal);
    },
  };
}

const profiles: Record<string, [string, number]> = {
  fabric: ["algodon", 0.32],
  leather: ["cuero", 0.46],
  cord: ["cordon", 0.44],
  clay: ["arcilla", 0.34],
  ink: ["arcilla", 0.22],
  paper: ["papel", 0.18],
  ivory: ["marfil", 0.29],
};
function surface(m: MeshStandardMaterial) {
  return profiles[m.name] ?? profiles.ivory;
}

function ceramic(root: Group) {
  const materials = new Set<MeshStandardMaterial>();
  const textures = new Set<Texture>();
  let disposed = false;
  let lighting: ReturnType<typeof illuminate> | undefined;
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
      const names = [...new Set([...materials].map((m) => surface(m)[0]))];
      const [environment, tiles] = await Promise.all([
        studio
          .loadAsync(base + "estudio.hdr")
          .then(keep)
          .catch(() => null),
        Promise.all(names.map(maps)),
      ]);
      if (disposed) return;
      if (environment) environment.mapping = EquirectangularReflectionMapping;
      for (const mat of materials) {
        const [name, strength] = surface(mat);
        const tile = tiles[names.indexOf(name)];
        mat.envMap = environment;
        mat.envMapIntensity = 0.41;
        if (tile) {
          mat.map = mat.roughnessMap = tile.tone;
          mat.normalMap = tile.normal;
          mat.normalScale.setScalar(strength);
        }
        mat.needsUpdate = true;
      }
      return {
        maps: tiles.every(Boolean),
        environment: !!environment,
      };
    } finally {
      loader.dispose();
    }
  }
  const updates: ((e: number, t: number, s: number, a: number) => void)[] = [];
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
      updates.push((e, t, s, a) => {
        g.scale.y *=
          0.13 +
          0.87 *
            Math.min(1, Math.max(0, e * 4 - index - 0.45 - j * 0.055)) *
            (1 + a * 0.09 * (Math.cos(t * 2 - j * 0.45) - 1)) *
            (s < 0 || s === index ? 1 : 0.38);
      });
    } else if (name === "phone")
      updates.push((e, t, _s, a) => {
        g.rotation.z = angle + 0.034 * a * Math.sin(t);
        g.position.y = y + 0.6 * (1 - e);
      });
    else if (name.startsWith("bead"))
      updates.push((e, t, _s, a) => {
        g.position.x = x + 0.052 * a * Math.sin(t);
      });
    else if (name === "coil")
      updates.push((e, t, _s, a) => {
        g.scale.y *= 1 + a * 0.03 * (Math.cos(t * 2) - 1);
      });
    else if (name === "lens")
      updates.push((e, t, s, a) => {
        g.position.x = x + 0.139 * a * Math.sin(t * 0.75);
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
      updates.push((e, t, _s, a) => {
        g.scale.y *= 0.62 + 0.38 * e + 0.012 * a * Math.sin(t + i);
      });
    else if (name.startsWith("tag") || name.startsWith("cord"))
      updates.push((e, t, _s, a) => {
        if (name.startsWith("tag")) {
          g.position.x = x * e;
          g.rotation.z = angle + 0.019 * a * Math.sin(t + i);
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
    materials,
    root,
    parts,
    illuminate(renderer: WebGLRenderer) {
      return (lighting ??= illuminate(renderer));
    },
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
