import {
  DataTexture,
  RepeatWrapping,
  Group,
  Mesh,
  MeshLambertMaterial,
  LinearFilter,
  LinearMipmapLinearFilter,
  DoubleSide,
  type Material,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export async function loadCeramic(slug: string, signal: AbortSignal) {
  const response = await fetch("/esculturas/" + slug + ".glb", { signal });
  if (!response.ok) throw Error("Escultura no disponible");
  const gltf = await new GLTFLoader().parseAsync(
    await response.arrayBuffer(),
    "",
  );
  return ceramic(gltf.scene);
}

function ceramic(root: Group) {
  // La iluminación difusa evita los reflejos blancos del esmalte.
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 17;
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels.fill(seed >>> 24, i, i + 3);
    pixels[i + 3] = 255;
  }
  const grain = new DataTexture(pixels, 256, 256);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.magFilter = LinearFilter;
  grain.minFilter = LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  function matte(color: number, knit = false) {
    const material = new MeshLambertMaterial({ color, side: DoubleSide });
    material.customProgramCacheKey = () => (knit ? "knit" : "clay");
    material.onBeforeCompile = (shader) => {
      shader.uniforms.knit = { value: knit };
      shader.uniforms.grain = { value: grain };
      shader.vertexShader =
        "varying vec3 surface;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nsurface=position;",
        );
      shader.fragmentShader =
        "uniform bool knit; uniform sampler2D grain; varying vec3 surface;\n" +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
        vec2 uvClay=surface.xy+surface.z*vec2(.63,.79);
        if(knit){
          vec2 st=surface.xy*vec2(177.,226.);
          float weight=1.-smoothstep(1.6,3.1,max(fwidth(st.x),fwidth(st.y)));
          diffuseColor.rgb*=1.+weight*(.15*sin(st.x)+.11*cos(st.y+1.7*sin(st.x)));
        }
        float fine=texture2D(grain,uvClay*.48).r;
        float pore=texture2D(grain,uvClay*.19).r;
        float cloud=texture2D(grain,uvClay*.034).r;
        diffuseColor.rgb*=.98+.42*(fine-.5)+.185*(pore-.5)+.08*(cloud-.5)-.32*smoothstep(.79,.98,pore);
      `,
        );
      // El relieve rompe los gradientes lisos sin añadir reflejos especulares.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
        #include <normal_fragment_maps>
        float relief=(fine-.5)*.24+(pore-.5)*.12;
        normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.));
      `,
      );
    };
    return material;
  }

  const ivory = matte(0xffead3);
  const materials: Record<string, MeshLambertMaterial> = {
    ivory,
    fabric: matte(0xffead3, true),
    clay: matte(0xc45a31),
    ink: matte(0x542519),
    paper: matte(0xdfb688),
    leather: matte(0xd56737),
  };
  const updates: ((e: number, t: number, s: number) => void)[] = [];
  const parts = root.children;
  const original = new Set<Material>();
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
      original.add(o.material);
      o.material = materials[o.material.name] ?? ivory;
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
  original.forEach((m) => m.dispose());
  return {
    root,
    parts,
    ivory,
    updates,
    dispose() {
      grain.dispose();
      root.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
    },
  };
}
