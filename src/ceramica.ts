import {
  DataTexture,
  RepeatWrapping,
  Group,
  InstancedMesh,
  Object3D,
  Mesh,
  MeshLambertMaterial,
  Shape,
  ExtrudeGeometry,
  Path,
  TorusGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  SphereGeometry,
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
    const material = new MeshLambertMaterial({ color });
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
          vec2 st=surface.xy*vec2(215.,300.);
          float weight=1.-smoothstep(1.6,3.1,max(fwidth(st.x),fwidth(st.y)));
          diffuseColor.rgb*=1.+weight*(.085*sin(st.x)+.065*cos(st.y+1.7*sin(st.x)));
        }
        float fine=texture2D(grain,uvClay*.48).r;
        float pore=texture2D(grain,uvClay*.19).r;
        float cloud=texture2D(grain,uvClay*.034).r;
        diffuseColor.rgb*=.99+.32*(fine-.5)+.115*(pore-.5)+.045*(cloud-.5)-.20*smoothstep(.79,.98,pore);
      `,
        );
    };
    return material;
  }
  const textile = matte(0xffebd3, true),
    ivory = matte(0xffebd3),
    clay = matte(0xc55c36),
    gold = matte(0xffbd66),
    ink = matte(0x703620);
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
    const profile = new Shape();
    profile.absarc(0, 0, r, 0, Math.PI * 2, false);
    const d = relief(g, p, profile, h, m, Math.min(0.045, h * 0.22));
    d.rotation.x = -Math.PI / 2;
    return d;
  }
  function relief(
    g: Group,
    p: Point,
    shape: Shape,
    d: number,
    m = ivory,
    b = 0.035,
  ) {
    const geo = new ExtrudeGeometry(shape, {
      depth: d,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 5,
      curveSegments: 24,
    });
    geo.translate(0, 0, -d / 2);
    return mesh(g, geo, p, m);
  }
  function ring(g: Group, p: Point, r: number, t: number, m = clay) {
    return mesh(g, new TorusGeometry(r, t, 12, 64), p, m);
  }
  function rounded(w: number, h: number, r: number) {
    const shape = new Shape(),
      x = w / 2,
      y = h / 2;
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    return shape;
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
      g.rotation.y = -0.38;
      g.userData.z = g.position.z = (i - 1) * 0.44;
      relief(
        g,
        [0, 0, 0],
        rounded(1.34, i === 1 ? 3.03 : 2.65, 0.27),
        0.16,
        ivory,
        0.052,
      );
      // Una llamada de dibujo por tramo de la onda. El grupo conserva la selección.
      const bars = new InstancedMesh(
        new RoundedBoxGeometry(0.105, 1, 0.11, 2, 0.052),
        clay,
        15,
      );
      const bar = new Object3D();
      bars.frustumCulled = false;
      g.add(bars);
      if (i !== 1)
        for (let j = 0; j < 3; j++)
          sphere(g, [(i - 1) * (1.04 + j * 0.12), 0, 0.192], 0.054 - j * 0.009);
      updates.push((e, t, s) => {
        for (let j = -7; j <= 7; j++) {
          const x = j * 0.129;
          bar.position.set(x, 0, 0.192);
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

    box(queue, [0, 0, 0], 2, 0.1, 0.34, clay);
    for (const z of [-0.15, 0.15])
      box(queue, [0, 0.065, z], 2, 0.08, 0.045, clay);
    for (let i = 0; i < 7; i++) {
      const bead = sphere(queue, [0, 0.18, 0], 0.114, ivory);
      updates.push(
        (e, t) => (bead.position.x = i * 0.26 - 0.84 + 0.06 * Math.sin(t)),
      );
    }
    path(
      phone,
      [
        [-1.33, -0.27, 0],
        [-1.08, 0.18, 0],
        [-0.55, 0.4, 0],
        [0.3, 0.44, 0],
        [1, 0.26, 0],
        [1.34, -0.22, 0],
      ],
      0.225,
      ivory,
    );
    for (const side of [-1, 1]) {
      const x = side * 1.34;
      sphere(phone, [x, -0.24, 0], 0.39, ivory);
      const face = new Shape();
      face.absarc(0, 0, 0.39, 0, Math.PI * 2, false);
      for (let k = 0; k < 19; k++) {
        const r = k === 0 ? 0 : k < 7 ? 0.125 : 0.245,
          a = (k * Math.PI) / (k < 7 ? 3 : 6);
        const hole = new Path();
        hole.absarc(
          r * Math.cos(a),
          r * Math.sin(a),
          0.043,
          0,
          Math.PI * 2,
          true,
        );
        face.holes.push(hole);
      }
      const cap = relief(phone, [x, -0.505, 0.405], face, 0.11, ivory, 0.009);
      cap.rotation.x = 0.58;
      disk(phone, [x, -0.402, 0.25], 0.35, 0.15).rotation.x = 0.58;
      const back = disk(phone, [x, -0.459, 0.334], 0.346, 0.025, ink);
      back.rotation.x = 0.58;
      ring(phone, [x, -0.457, 0.332], 0.38, 0.021, ivory).rotation.x = 0.58;
      const y = side * 0.5;
      for (const dz of [-0.09, 0, 0.09])
        path(
          routes,
          [
            [-1.52, -0.05, dz],
            [-0.8, -0.05, dz],
            [0.64, y, dz],
            [1.12, y, dz],
          ],
          dz === 0 ? 0.092 : 0.052,
        );
      disk(routes, [1.12, y, 0], 0.265, 0.085);
      if (side < 0) sphere(routes, [1.12, y + 0.14, 0], 0.115, ivory);
      const branch = new CatmullRomCurve3([
        new Vector3(-1.52, -0.05, 0),
        new Vector3(-0.8, -0.05, 0),
        new Vector3(0.64, y, 0),
        new Vector3(1.12, y, 0),
      ]);
      for (const u of [0.53, 0.64, 0.75]) {
        const p = branch.getPointAt(u);
        sphere(routes, [p.x, p.y + 0.156, p.z], 0.084, ivory);
      }
    }
    for (let i = -5; i <= 5; i++) {
      const coil = ring(
        queue,
        [1.44 + i * 0.132, 0.04, 0],
        0.1 + 0.385 * Math.exp((-i * i) / 9),
        0.077,
      );
      coil.rotation.y = 1.25;
    }
    const contact = sphere(routes, [0, 0, 0.1], 0.115, ivory);
    updates.push((e, t, s) => {
      phone.rotation.z = 0.19 + 0.035 * Math.sin(t);
      phone.position.y = 0.8 + 0.6 * (1 - e);
      const f = s === 2 ? 1 : e;
      contact.position.set(-1.8 + 2.92 * f, 0.09 + 0.55 * f, 0);
    });
  } else if (slug === "sgpi") {
    const book = part(0, -1.24, 0);
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const page = new Shape(),
          arch = 0.21 + j * 0.082;
        page.moveTo(-1, 0);
        page.quadraticCurveTo(0, arch, 1, 0);
        page.lineTo(1, -0.046);
        page.quadraticCurveTo(0, arch - 0.046, -1, -0.046);
        page.closePath();
        const leaf = relief(
          book,
          [side * 1.02, j * 0.103, 0],
          page,
          1.54,
          ivory,
          0.018,
        );
        updates.push(
          (e) => (leaf.rotation.z = side * (0.1 + j * 0.035 + (1 - e) * 0.6)),
        );
      }

    book.rotation.x = 0.41;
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

      const sheet = new Shape();
      sheet.moveTo(-0.4, -0.48);
      sheet.lineTo(0.4, -0.48);
      sheet.lineTo(0.4, 0.25);
      sheet.lineTo(0.17, 0.48);
      sheet.lineTo(-0.4, 0.48);
      sheet.closePath();
      relief(papers, [x, y, 0], sheet, 0.09);
      const fold = new Shape();
      fold.moveTo(0, 0);
      fold.lineTo(0.22, 0);
      fold.lineTo(0, 0.22);
      fold.closePath();
      relief(papers, [x + 0.16, y + 0.245, 0.085], fold, 0.035, ivory, 0.018);
      if (!i)
        for (let j = 0; j < 4; j++)
          box(
            papers,
            [x - 0.245 + j * 0.16, y - 0.16 + j * 0.056, 0.1],
            0.112,
            0.17 + j * 0.112,
            0.08,
            clay,
            0.02,
          );
      if (i < 0) {
        path(
          papers,
          [
            [x - 0.3, y + 0.28, 0.1],
            [x - 0.3, y - 0.31, 0.1],
            [x + 0.3, y - 0.31, 0.1],
          ],
          0.02,
        );
        for (let k = 0; k < 5; k++)
          sphere(
            papers,
            [
              x - 0.185 + k * 0.113,
              y - 0.143 + k * 0.074 + 0.063 * Math.cos(k * 3),
              0.1,
            ],
            0.049,
          );
      }
      if (i > 0) {
        const dots: Point[] = [
          [x - 0.24, y, 0.1],
          [x, y + 0.204, 0.1],
          [x + 0.22, y - 0.18, 0.1],
        ];
        dots.forEach((p, k) => {
          sphere(papers, p, 0.073);
          path(papers, [p, dots[(k + 1) % 3]], 0.022);
        });
      }
    }
    const lens = part(0.82, -0.21, 1.17);
    sphere(lens, [0.72, -0.72, 0.24], 0.105);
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
        [0.57, -0.57, 0.1],
        [0.72, -0.72, 0.24],
      ],
      0.105,
    );
    updates.push((e, t, s) => {
      papers.scale.y = 0.1 + 0.9 * e;
      lens.position.x = 0.82 + 0.18 * Math.sin(t * 0.75);
      lens.position.y = s === 2 ? 0.76 : 0.19;
    });
  } else if (slug === "productos-ofertas") {
    const shirt = part(-1, 0, 0),
      ball = part(1, 0, 0),
      price = part(0, -1.27, 1.04);

    const jersey = new Shape();
    jersey.moveTo(-0.65, -0.52);
    jersey.quadraticCurveTo(-0.58, 0.03, -0.64, 0.39);
    jersey.lineTo(-0.83, 0.34);
    jersey.lineTo(-0.98, 0.7);
    jersey.quadraticCurveTo(-0.76, 1, -0.33, 1.09);
    jersey.quadraticCurveTo(0, 0.58, 0.33, 1.09);
    jersey.quadraticCurveTo(0.76, 1, 0.98, 0.7);
    jersey.lineTo(0.83, 0.34);
    jersey.lineTo(0.64, 0.39);
    jersey.quadraticCurveTo(0.58, 0.03, 0.65, -0.52);
    jersey.quadraticCurveTo(0, -0.62, -0.65, -0.52);
    relief(shirt, [0, 0, 0], jersey, 0.24, ivory, 0.045);
    path(
      shirt,
      [
        [-0.33, 1.09, 0.14],
        [0, 0.84, 0.14],
        [0.33, 1.09, 0.14],
      ],
      0.046,
    );
    for (const k of [-1, 1]) {
      path(
        shirt,
        [
          [k * 0.65, 0.405, 0.144],
          [k * 0.82, 0.342, 0.144],
          [k * 0.975, 0.7, 0.144],
        ],
        0.025,
      );
      path(
        shirt,
        [
          [k * 0.45, 1.02, 0.154],
          [k * 0.65, 0.94, 0.154],
          [k * 0.77, 0.85, 0.154],
        ],
        0.027,
      );
    }
    path(
      shirt,
      [
        [-0.61, -0.46, 0.151],
        [0, -0.51, 0.151],
        [0.61, -0.46, 0.151],
      ],
      0.011,
      ivory,
    );
    sphere(ball, [0, 0.18, 0], 0.77);
    for (const angle of [0, 1.57, -1.57]) {
      const seam = path(
        ball,
        Array.from(
          { length: 33 },
          (_, i) =>
            [
              0.761 * Math.sin((i * Math.PI) / 16),
              0.761 * Math.cos((i * Math.PI) / 16),
              0,
            ] as Point,
        ),
        0.019,
        ink,
      );
      seam.position.y = 0.18;
      seam.rotation.y = angle * 0.58;
      seam.rotation.z = 0.4;
    }
    ring(ball, [0, 0.18, 0], 0.761, 0.018, ink).rotation.set(1.57, 0, 0.4);
    for (const g of [shirt, ball]) {
      const base = relief(
        g,
        [0, -0.79, 0],
        rounded(1.71, 1.4, 0.32),
        0.27,
        ivory,
        0.075,
      );
      base.rotation.x = -Math.PI / 2;
      const ribbon = relief(
        g,
        [0, -0.79, 0],
        rounded(1.86, 1.55, 0.39),
        0.048,
        clay,
        0.012,
      );
      ribbon.rotation.x = -Math.PI / 2;
    }
    for (let i = 0; i < 4; i++) {
      const coin = disk(price, [0, 0, 0], 0.32, 0.094, clay);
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
    relief(chart, [0, 0, -0.24], rounded(1.8, 2.88, 0.28), 0.15, ivory, 0.05);
    chart.rotation.y = -0.12;
    for (let i = 0; i < 3; i++) {
      disk(db, [0, i * 0.38 - 0.33, 0], 0.72, 0.32);
      const y = -0.02 - i * 0.38,
        x = 1.12 + i * 0.53;
      const bend = new CatmullRomCurve3([
        new Vector3(-1.6, y, 0.24),
        new Vector3(x - 0.65, y, 0.24),
        new Vector3(x - 0.29, y + 0.055, 0.24),
        new Vector3(x - 0.08, y + 0.23, 0.24),
        new Vector3(x, y + 0.55, 0.24),
        new Vector3(x, 0.61 + i * 0.33, 0.24),
      ]);
      const strip = mesh(
        flow,
        new ExtrudeGeometry(rounded(0.24, 0.215, 0.045), {
          steps: 48,
          curveSegments: 4,
          extrudePath: bend,
          bevelEnabled: false,
        }),
        [0, 0, 0],
        clay,
      );
      const pulse = sphere(flow, [0, y, 0.35], 0.052, gold);
      updates.push((e, t) => {
        strip.scale.y = 0.65 + 0.35 * e;
        strip.position.y = y * (1 - strip.scale.y);
        pulse.position.x = -1.23 + 0.62 * (1 + Math.sin(t + i));
      });
    }
  } else if (slug === "hm-fashion") {
    const shirt = part(0, 0, -0.4, 0);

    const fabric = new Shape();
    fabric.moveTo(-1.54, -1.22);
    fabric.lineTo(-1.59, 0.12);
    fabric.lineTo(-2.09, -0.06);
    fabric.lineTo(-2.31, 0.66);
    fabric.quadraticCurveTo(-2.02, 1.13, -0.79, 1.35);
    fabric.quadraticCurveTo(0, 0.54, 0.79, 1.35);
    fabric.quadraticCurveTo(2.02, 1.13, 2.31, 0.66);
    fabric.lineTo(2.09, -0.06);
    fabric.lineTo(1.59, 0.12);
    fabric.lineTo(1.54, -1.22);
    fabric.quadraticCurveTo(0, -1.44, -1.54, -1.22);
    relief(shirt, [0, 0, 0], fabric, 0.29, textile, 0.095);
    box(shirt, [0, -0.55, -0.16], 3.32, 1.74, 0.45, ivory, 0.2);
    for (const side of [-1, 1]) {
      path(
        shirt,
        [
          [side * 1.57, 0.12, 0.23],
          [side * 1.86, 0.06, 0.23],
          [side * 2.12, -0.02, 0.23],
        ],
        0.042,
        ivory,
      );
      path(
        shirt,
        [
          [side * 1.32, 1.19, 0.23],
          [side * 1.51, 0.74, 0.23],
          [side * 1.57, 0.14, 0.23],
        ],
        0.028,
        ivory,
      );
    }
    path(
      shirt,
      [
        [-0.82, 1.35, 0.25],
        [-0.47, 1.05, 0.25],
        [0, 0.94, 0.25],
        [0.47, 1.05, 0.25],
        [0.82, 1.35, 0.25],
      ],
      0.107,
      ivory,
    );
    ring(shirt, [0, 0.95, 0.52], 0.11, 0.045);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.93,
        g = part(x, -0.24, 0.28, i);
      const tag = rounded(0.71, 1.16, 0.115);
      const eye = new Path();
      eye.absarc(0, 0.413, 0.069, 0, Math.PI * 2, true);
      tag.holes.push(eye);
      relief(g, [0, 0, 0], tag, 0.11, ivory, 0.023);
      ring(g, [0, 0.413, 0.085], 0.082, 0.013, ink);
      path(
        g,
        [
          [0, 0.413, 0.09],
          [0, 0.55, 0.12],
          [-x * 0.52, 0.77, 0.075],
          [-x, 1.19, -0.16],
        ],
        0.024,
      );
      if (i === 3) {
        for (let j = 0; j < 3; j++)
          box(
            g,
            [-0.18 + j * 0.18, -0.21 + j * 0.07, 0.11],
            0.107,
            0.15 + j * 0.14,
            0.085,
            clay,
            0.035,
          );
      } else if (i === 1) {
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
        g.rotation.z = 0.025 * Math.sin(t + i);
      });
    }
  }
  root.traverse((o) => {
    if (o instanceof Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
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
      [ivory, clay, gold, ink, textile].forEach((m) => m.dispose());
    },
  };
}
