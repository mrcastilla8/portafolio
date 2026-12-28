import {
  DataTexture,
  RepeatWrapping,
  Group,
  InstancedMesh,
  Object3D,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  CylinderGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  type BufferGeometry,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
type Point = [number, number, number];
export function ceramic(slug: string) {
  const root = new Group(),
    parts: Group[] = [];
  const ivory = new MeshStandardMaterial({ color: 0xffe1b7, roughness: 0.87 });
  const clay = new MeshStandardMaterial({ color: 0xbc4828, roughness: 0.79 });
  // Grano reproducible para que el acabado estático coincida con la escena.
  const pixels = new Uint8Array(128 * 128 * 4);
  let seed = 11;
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels.fill(230 + (seed % 26), i, i + 3);
    pixels[i + 3] = 255;
  }
  const grain = new DataTexture(pixels, 128, 128);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.repeat.set(2, 2);
  grain.needsUpdate = true;
  ivory.map = clay.map = grain;
  const gold = new MeshStandardMaterial({ color: 0xffbe4a });
  const updates: ((entry: number, t: number, selected: number) => void)[] = [];
  function part(x: number, y: number, z: number, index = parts.length) {
    const g = new Group();
    g.position.set(x, y, z);
    g.userData = { index, z };
    parts.push(g);
    root.add(g);
    return g;
  }
  function mesh(g: Group, shape: BufferGeometry, point: Point, m: Material) {
    const obj = new Mesh(shape, m);
    obj.position.set(...point);
    g.add(obj);
    return obj;
  }
  function box(
    g: Group,
    p: Point,
    w: number,
    h: number,
    d: number,
    m = ivory,
    r = 0.09,
  ) {
    return mesh(g, new RoundedBoxGeometry(w, h, d, 2, r), p, m);
  }
  function sphere(g: Group, p: Point, r: number, m = clay) {
    return mesh(g, new SphereGeometry(r, 24, 16), p, m);
  }
  function disk(g: Group, p: Point, r: number, h: number, m = ivory) {
    return mesh(g, new CylinderGeometry(r, r, h, 48), p, m);
  }
  function path(g: Group, points: Point[], r = 0.04, m = clay) {
    return mesh(
      g,
      new TubeGeometry(
        new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
        32,
        r,
        8,
      ),
      [0, 0, 0],
      m,
    );
  }
  if (slug === "live-whisper") {
    for (let i = 0; i < 3; i++) {
      const g = part((i - 1) * 1.8, 0, 0);
      g.rotation.y = -0.55;
      g.userData.z = g.position.z = (1 - i) * 0.44;
      box(g, [0, 0, 0], 1.36, i === 1 ? 3.14 : 2.7, 0.25, ivory, 0.13);
      // Una llamada de dibujo por tramo de la onda. El grupo conserva la selección.
      const bars = new InstancedMesh(
        new RoundedBoxGeometry(0.105, 1, 0.11, 2, 0.052),
        clay,
        15,
      );
      const bar = new Object3D();
      bars.frustumCulled = false;
      g.add(bars);
      updates.push((e, t, s) => {
        for (let j = -7; j <= 7; j++) {
          const x = j * 0.122;
          bar.position.set(x, 0, 0.24);
          bar.scale.y =
            0.1 +
            (i === 1 ? 1.52 : 1.1) *
              Math.exp(-x * x * 5) *
              (0.87 + 0.13 * Math.cos(t * 2 - j * 0.45)) *
              (s < 0 || s === i ? 1 : 0.38) *
              Math.min(1, Math.max(0, e * 4 - i - 0.5 - x * 0.5));
          bar.updateMatrix();
          bars.setMatrixAt(j + 7, bar.matrix);
        }
        bars.instanceMatrix.needsUpdate = true;
        bars.boundingSphere = null;
      });
    }
  } else if (slug === "marketing-crm") {
    const queue = part(-1.55, -0.7, 0),
      phone = part(0, 0.65, 0),
      routes = part(1.25, -0.65, 0);
    box(queue, [0, 0, 0], 2, 0.13, 0.28, clay);
    for (let i = 0; i < 5; i++) {
      const ball = sphere(queue, [i * 0.36 - 0.84, 0.18, 0], 0.13, ivory);
      updates.push(
        (e, t) => (ball.position.x = i * 0.36 - 0.84 + 0.1 * Math.sin(t)),
      );
    }
    path(
      phone,
      [
        [-1.42, -0.32, 0],
        [-1, 0.27, 0],
        [0, 0.49, 0],
        [1, 0.27, 0],
        [1.42, -0.32, 0],
      ],
      0.24,
      ivory,
    );
    for (const side of [-1, 1]) {
      const ear = disk(phone, [side * 1.4, -0.35, 0], 0.42, 0.4);
      ear.rotation.x = -0.75;
      for (let k = 0; k < 7; k++)
        sphere(
          phone,
          [
            side * 1.4 + 0.19 * Math.cos(k * 0.9),
            -0.5 + 0.12 * Math.sin(k * 0.9),
            0.15 + 0.13 * Math.sin(k * 0.9),
          ],
          0.04,
          clay,
        );
      path(
        routes,
        [
          [-1.8, -0.05, 0],
          [-1, 0, 0],
          [0.5, side * 0.55, 0],
          [1.3, side * 0.57, 0],
        ],
        0.09,
      );
      sphere(routes, [1.3, side * 0.57, 0], 0.2, ivory);
    }
    const contact = sphere(routes, [0, 0, 0.1], 0.15, ivory);
    updates.push((e, t, s) => {
      phone.rotation.z = 0.13 + 0.035 * Math.sin(t);
      phone.position.y = 0.65 + 1 - e;
      const f = s === 2 ? 1 : e;
      contact.position.set(-1.8 + 3 * f, 0.6 * f, 0.18);
    });
  } else if (slug === "sgpi") {
    const book = part(0, -1, 0);
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const leaf = box(
          book,
          [side * 1.02, j * 0.09, 0],
          2.09,
          0.09,
          1.36,
          j ? ivory : clay,
        );
        leaf.rotation.z = side * (0.1 + j * 0.035);
        updates.push(
          (e) => (leaf.rotation.z = side * (0.1 + j * 0.035 + (1 - e) * 0.6)),
        );
      }

    book.rotation.x = 0.32;
    const papers = part(0, 0, 0);
    for (let i = -1; i <= 1; i++) {
      const x = i * 1.42,
        y = 1.23 - Math.abs(i) * 0.43;
      path(
        papers,
        [
          [0, -0.8, 0],
          [x * 0.25, -0.07, 0],
          [x, y - 0.38, 0],
        ],
        0.04,
      );
      sphere(papers, [x * 0.25, -0.07, 0], 0.1);
      box(papers, [x, y, 0], 0.91, 0.93, 0.13);
      for (let j = 0; j < 3; j++)
        box(
          papers,
          [x - 0.21 + j * 0.21, y - 0.12 + j * 0.065, 0.09],
          0.13,
          0.22 + j * 0.13,
          0.06,
          clay,
        );
    }
    const lens = part(0.82, -0.21, 0.64);
    path(
      lens,
      Array.from(
        { length: 33 },
        (_, i) =>
          [
            0.53 * Math.cos((i * Math.PI) / 16),
            0.53 * Math.sin((i * Math.PI) / 16),
            0,
          ] as Point,
      ),
      0.069,
    );
    path(
      lens,
      [
        [0.37, -0.37, 0],
        [0.65, -0.65, 0],
        [1, -1, 0],
      ],
      0.105,
    );
    updates.push((e, t, s) => {
      papers.scale.y = 0.1 + 0.9 * e;
      lens.position.x = 0.82 + 0.18 * Math.sin(t * 0.75);
      lens.position.y = s === 2 ? 0.76 : -0.21;
    });
  } else if (slug === "productos-ofertas") {
    const shirt = part(-1, 0, 0),
      ball = part(1, 0, 0),
      price = part(0, -1.27, 0.6);
    box(shirt, [0, 0.24, 0], 1.17, 1.6, 0.35);
    for (const side of [-1, 1]) {
      box(shirt, [side * 0.6, 0.81, 0], 0.55, 0.55, 0.36).rotation.z =
        -side * 0.5;
      box(shirt, [side * 0.74, 0.61, 0], 0.53, 0.11, 0.38, clay).rotation.z =
        -side * 0.5;
    }
    path(
      shirt,
      [
        [-0.32, 1, 0.2],
        [0, 0.77, 0.2],
        [0.32, 1, 0.2],
      ],
      0.06,
    );
    sphere(ball, [0, 0.18, 0], 0.77);
    for (const angle of [0, 1.57, 0.74]) {
      const seam = path(
        ball,
        Array.from(
          { length: 33 },
          (_, i) =>
            [
              0.77 * Math.sin((i * Math.PI) / 16),
              0.18 + 0.77 * Math.cos((i * Math.PI) / 16),
              0,
            ] as Point,
        ),
        0.021,
        ivory,
      );
      seam.rotation.y = angle;
    }
    for (const g of [shirt, ball]) box(g, [0, -0.73, 0], 1.86, 0.26, 1.13);
    for (let i = 0; i < 4; i++) {
      const coin = disk(price, [0, 0, 0], 0.32, 0.13, clay);
      updates.push((e, _t, s) => {
        const f = s < 0 ? e : s === 2 ? 1 : 0;
        coin.position.x = (i < 2 ? -1.25 : 1.25) * (1 - f);
        coin.position.y = ((i % 2) * (1 - f) + i * f) * 0.15;
        coin.scale.setScalar(i === 3 ? 1 - f : 1);
        shirt.position.x = -1.25 + 0.32 * f;
        ball.position.x = -shirt.position.x;
      });
    }
  } else if (slug === "bi-olist") {
    const db = part(-1.96, -0.45, 0),
      flow = part(0, 0, 0),
      chart = part(1.7, 0, 0);
    box(chart, [0, 0, -0.24], 1.8, 2.88, 0.24);
    for (let i = 0; i < 3; i++) {
      disk(db, [0, i * 0.38 - 0.33, 0], 0.72, 0.32);
      const y = i * 0.38 - 0.84,
        x = 0.94 + i * 0.5;
      path(
        flow,
        [
          [-1.7, y, 0],
          [-0.62, y, 0],
          [x - 0.33, y + 0.15, 0],
          [x, y + 0.54, 0],
        ],
        0.115,
      );
      const bar = box(chart, [x - 1.7, 0, 0], 0.24, 1, 0.24, clay);
      const pulse = sphere(flow, [0, y, 0], 0.115, gold);
      updates.push((e, t) => {
        bar.scale.y = 0.1 + e * (0.7 + i * 0.36);
        bar.position.y = y + 0.5 + bar.scale.y / 2;
        pulse.position.x = -1.33 + 0.66 * (1 + Math.sin(t + i));
      });
    }
  } else if (slug === "hm-fashion") {
    const shirt = part(0, 0, -0.4, 0);
    box(shirt, [0, 0, 0], 3.42, 2.8, 0.45, ivory, 0.22);
    for (const side of [-1, 1])
      box(shirt, [side * 1.76, 0.65, 0], 1.1, 1.2, 0.43).rotation.z =
        -side * 0.48;
    path(
      shirt,
      [
        [-0.65, 1.4, 0.27],
        [0, 1, 0.27],
        [0.65, 1.4, 0.27],
      ],
      0.07,
    );
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.93,
        g = part(x, -0.24, 0.24, i);
      path(
        g,
        [
          [-x, 1.42, 0],
          [-x * 0.4, 0.94, 0],
          [0, 0.55, 0],
        ],
        0.035,
      );
      box(g, [0, 0, 0], 0.78, 1.13, 0.18);
      sphere(g, [0, 0.39, 0.11], 0.065);
      if (i === 1) {
        sphere(g, [-0.17, -0.08, 0.11], 0.108);
        sphere(g, [0.17, -0.08, 0.11], 0.108);
        box(g, [0, -0.08, 0.11], 0.36, 0.05, 0.05, clay);
      } else if (i === 2)
        path(g, [
          [-0.27, -0.28, 0.13],
          [-0.1, 0, 0.13],
          [0.08, -0.14, 0.13],
          [0.25, 0.15, 0.13],
        ]);
      else
        for (let j = 0; j < 5; j++)
          sphere(
            g,
            [
              0.21 * Math.cos(j * 1.26),
              -0.12 + 0.21 * Math.sin(j * 1.26),
              0.11,
            ],
            i === 0 ? 0.07 : 0.085,
          );
      updates.push((e, t) => {
        g.position.x = x * e;
        g.rotation.z = 0.05 * Math.sin(t + i);
      });
    }
  }
  return {
    root,
    parts,
    ivory,
    clay,
    gold,
    updates,
    dispose() {
      grain.dispose();
      const shapes = new Set<BufferGeometry>();
      root.traverse((o) => {
        if (o instanceof InstancedMesh) o.dispose();
        if (o instanceof Mesh) shapes.add(o.geometry);
      });
      shapes.forEach((s) => s.dispose());
      [ivory, clay, gold].forEach((m) => m.dispose());
    },
  };
}
