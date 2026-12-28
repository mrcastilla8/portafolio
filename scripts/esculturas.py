"""Blender 4.5 en segundo plano. Coordenadas de diseño: X lateral, Y vertical, Z hacia el lector."""

import bpy
import bmesh
import sys
from math import sin, cos, pi, exp, sqrt, tau
from mathutils import Vector, Matrix
from pathlib import Path

repo = Path(__file__).resolve().parents[1]
out = repo / "public" / "esculturas"
studio = repo / "private" / "alta"
studio.mkdir(parents=True, exist_ok=True)
V = Vector


def xyz(p):
    return V((p[0], -p[2], p[1]))


def samples(n):
    return [i / n for i in range(n + 1)]


def group(name, p=(0, 0, 0), angle=0, tilt=0, yaw=0):
    global parent
    parent = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(parent)
    parent.location = xyz(p)
    parent.rotation_euler = (tilt, -angle, yaw)
    return parent


def finish(o, m):
    o.parent = parent
    o.data.materials.append(mats[m])
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def grid(rows, m="ivory", loop=True, caps=False):
    n = len(rows[0])
    size = len(rows) * n
    faces = [
        (a + j, a + k, a + n + k, a + n + j)
        for a in range(0, size - n, n)
        for j in range(n if loop else n - 1)
        for k in [(j + 1) % n]
    ]
    if caps:
        faces.extend([list(reversed(range(n))), list(range(size - n, size))])
    mesh = bpy.data.meshes.new(m)
    mesh.from_pydata([xyz(p) for r in rows for p in r], [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new(m, mesh)
    bpy.context.collection.objects.link(o)
    return finish(o, m)


def tube(points, r, m="clay", n=10):
    pts = list(map(V, points))
    rows = []
    axis = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(0, i - 1)]).normalized()
        if axis is None:
            axis = t.orthogonal()
        b = t.cross(axis).normalized()
        axis = b.cross(t)
        rad = r(i / (len(pts) - 1)) if callable(r) else r
        rows.append(
            [
                p + rad * (axis * cos(tau * j / n) + b * sin(tau * j / n))
                for j in range(n)
            ]
        )
    return grid(rows, m, True, True)


def ellipse(c, u, v, r, m="clay", steps=48):
    normal = V(u).cross(V(v)).normalized()
    rows = []
    for t in samples(steps)[:-1]:
        center = V(c) + V(u) * cos(t * tau) + V(v) * sin(t * tau)
        radial = (center - V(c)).normalized()
        rows.append(
            [
                center + r * (radial * cos(a * tau) + normal * sin(a * tau))
                for a in samples(10)[:-1]
            ]
        )
    grid(rows + [rows[0]], m)


def ball(p, r, m="clay", n=16):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=n, ring_count=n // 2, radius=r, location=xyz(p)
    )
    return finish(bpy.context.object, m)


def bevel(o, r):
    mod = o.modifiers.new("Redondeo", "BEVEL")
    mod.width = r
    mod.segments = 5
    mod.harden_normals = True
    o.modifiers.new("Superficie", "WEIGHTED_NORMAL")
    return o


def box(p, d, r, m="ivory", angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz(p))
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*map(abs, xyz(d)), 1)))
    o.rotation_euler.y = -angle
    return bevel(finish(o, m), r)


def disk(p, r, h, m="ivory", b=0.04):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=h, location=xyz(p))
    return bevel(finish(bpy.context.object, m), b)


def plaque(w, h, r, d, m="ivory", cut=0):
    # Perímetro redondeado con cantos suavizados y esquina plegada opcional.
    rows = []
    for z, inset in [
        (-d, 0.035),
        (-d + 0.009, 0.013),
        (-d + 0.024, 0.003),
        (-d + 0.036, 0),
        (d - 0.036, 0),
        (d - 0.024, 0.003),
        (d - 0.009, 0.013),
        (d, 0.035),
    ]:
        row = []
        for j, (a, b) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
            for t in samples(8):
                q = (j + t) * pi / 2
                if j == 0 and cut:
                    row.append(
                        (w / 2 - inset - cut * t, h / 2 - inset - cut * (1 - t), z)
                    )
                else:
                    row.append(
                        (
                            a * (w / 2 - r) + (r - inset) * cos(q),
                            b * (h / 2 - r) + (r - inset) * sin(q),
                            z,
                        )
                    )
        rows.append(row)
    grid(rows, m, True, True)


def wave():
    for i in range(3):
        group("panel" + str(i), ((i - 1) * 1.74, 0, (1 - i) * 0.36), yaw=0.46)
        plaque(1.46, 3.08 - i * 0.19, 0.23, 0.155)
        for j in range(-7 - (5 if i == 0 else 0), 8 + (5 if i == 2 else 0)):
            x = j * 0.116
            h = 0.012 + (0.88 if i == 1 else 0.56) * exp(-(abs(x * 2.38) ** 1.65))
            r = 0.049 * min(1, (14 - abs(j)) * 0.23)
            group(
                f"wave{i}x{j + 12}",
                ((i - 1) * 1.74 + x, 0, 0.61 + (1 - i) * 0.23 - 0.13 * x),
            )
            tube([(0, -h, 0), (0, h, 0)], r, "clay", 12)
            for sign in (-1, 1):
                ball((0, sign * h, 0), r, "clay", 12)


def phone():
    group("phone", (0, 0.78, 0), 0.31)
    tube(
        [
            (1.38 * sin(q), 0.5 * cos(q) - 0.11, 0)
            for q in [(t - 0.5) * 2.94 for t in samples(56)]
        ],
        lambda t: 0.23 + 0.13 * abs(2 * t - 1) ** 4,
        "ivory",
        32,
    )
    for s in (-1, 1):
        center = V((s * 1.37, -0.08, 0))
        normal = V((0, -0.72, 0.694)).normalized()
        u = V((1, 0, 0))
        v = normal.cross(u)

        def pos(z, x=0, y=0):
            return center + normal * z + u * x + v * y

        grid(
            [
                [pos(z, r * cos(q * tau), r * sin(q * tau)) for q in samples(56)[:-1]]
                for z, r in [
                    (-0.33, 0.08),
                    (-0.29, 0.23),
                    (-0.21, 0.33),
                    (-0.11, 0.39),
                    (0, 0.423),
                    (0.19, 0.43),
                    (0.24, 0.42),
                    (0.265, 0.403),
                    (0.27, 0.375),
                    (0.29, 0.375),
                    (0.31, 0.389),
                    (0.355, 0.382),
                    (0.38, 0.36),
                    (0.397, 0.32),
                    (0.398, 0.30),
                ]
            ],
            "ivory",
            True,
            True,
        )
        ellipse(pos(0.278), u * 0.372, v * 0.372, 0.009, "ink")
        for k in range(19):
            a = k * pi / (3 if k < 7 else 6)
            r = 0 if k == 0 else 0.12 if k < 7 else 0.234
            c = pos(0.4, r * cos(a), r * sin(a))
            ellipse(c, u * 0.039, v * 0.039, 0.009, "ivory", 12)
            tube([c - normal * 0.003, c + normal * 0.002], 0.033, "ink", 12)
    group("queue", (-1.86, -0.73, 0))
    box((0, 0, 0), (1.51, 0.12, 0.38), 0.05, "clay")
    for i in range(6):
        group("bead" + str(i), (-2.45 + i * 0.218, -0.56, 0))
        ball((0, 0, 0), 0.107, "ivory")
    group("coil", (-0.31, -0.73, 0))
    for j in range(-6, 7):
        r = 0.095 + 0.54 * exp(-(abs(j / 3.1) ** 1.62))
        grid(
            [
                [
                    (j * 0.142 + a, rad * cos(t * tau), rad * sin(t * tau))
                    for t in samples(40)[:-1]
                ]
                for a, rad in [
                    (-0.078, r),
                    (-0.06, r + 0.047),
                    (-0.028, r + 0.071),
                    (0, r + 0.077),
                    (0.028, r + 0.071),
                    (0.06, r + 0.047),
                    (0.078, r),
                ]
            ],
            "clay",
            True,
            True,
        )
    group("routes", (0, -0.73, 0))
    for s in (-1, 1):

        def route(t):
            return V((0.56 + 1.77 * t, s * 0.67 * (1 - cos(pi * t)) / 2, -s * 0.32 * t))

        for j in [-1, 0, 1]:
            tube(
                [route(t) + V((0, 0.048 * abs(j), 0.129 * j)) for t in samples(36)],
                0.099 if j == 0 else 0.064,
            )
        disk(route(1), 0.31, 0.17)
        for t in [0.39, 0.56, 0.73, 1]:
            ball(route(t) + V((0, 0.185, 0)), 0.1, "ivory")


def research():
    group("book", (0, -1.32, 0), tilt=0.31)
    for s in [-1, 1]:
        for j in range(7):
            height = 0.066 if j else 0.1
            rows = []
            for t in samples(40):
                x = s * (0.015 + t * (2.04 - 0.043 * j))
                y = j * 0.054 + 0.128 * t + (0.082 + j * 0.045) * sin(pi * t) ** 0.82
                rows.append(
                    [
                        (x, y + h, z)
                        for z, h in [
                            (-0.91, 0),
                            (0.91, 0),
                            (0.94, 0.016),
                            (0.94, height - 0.016),
                            (0.91, height),
                            (-0.91, height),
                            (-0.94, height - 0.016),
                            (-0.94, 0.016),
                        ]
                    ]
                )
            grid(rows, "ivory" if j else "paper", True, True)
    tube([(0, 0, -0.94), (0, 0, 0.94)], 0.08, "paper")
    ball((0, 0.335, 0), 0.091, "clay")
    for s in [-1, 0, 1]:
        group("branches" + str(s + 1), (0, -1.32, 0))
        x = 1.27 * s
        y = 0.78 if s else 1.28
        pts = [
            (
                (x - 0.038 * s) * (0.5 - 0.5 * cos(pi * t)),
                0.825 + (y + 0.035) * t,
                -0.303 * t,
            )
            for t in samples(36)
        ]
        if s == 0:
            tube([(0, 0, 0), (0, 0.825, 0)], 0.045)
            ball((0, 0.825, 0), 0.083)
        tube(pts, 0.028)
        for i in [18, 36]:
            ball(pts[i], 0.066)
        group("doc" + str(s + 1), (x, y, -0.34), -0.085 * s)
        plaque(0.8, 1.02, 0.08, 0.052, cut=0.227)
        grid(
            [
                [
                    (0.16 + 0.23 * t, 0.5 - 0.23 * t, 0.061),
                    (0.16 + 0.23 * t, 0.26, 0.088 + 0.035 * sin(pi * t)),
                ]
                for t in samples(14)
            ],
            "paper",
            False,
        )
        if s == 0:
            for k in range(4):
                box(
                    (-0.227 + k * 0.15, -0.245 + k * 0.06, 0.087),
                    (0.103, 0.16 + k * 0.12, 0.076),
                    0.023,
                    "clay",
                )
        elif s < 0:
            tube(
                [(-0.27, 0.256, 0.074), (-0.27, -0.33, 0.074), (0.29, -0.33, 0.074)],
                0.017,
            )
            for k, h in enumerate([-0.2, -0.087, -0.14, 0.033, 0.14]):
                ball((-0.16 + 0.095 * k, h, 0.087), 0.042)
        else:
            p = [(-0.22, -0.14, 0.082), (0.06, 0.13, 0.082), (0.22, -0.22, 0.082)]
            for i in range(3):
                ball(p[i], 0.069)
                tube([p[i], p[i - 1]], 0.018)

    group("lens", (0.81, -0.28, 1.17))
    ellipse((0, 0, 0), (0.515, 0, 0), (0, 0.515, 0), 0.055, steps=72)
    ellipse((0, 0, -0.049), (0.515, 0, 0), (0, 0.515, 0), 0.033)
    for x, y in [(0.14, 0.21), (0.16, -0.18)]:
        tube([(-0.21, 0.012, 0), (x, y, 0)], 0.023)
        ball((x, y, 0), 0.068)
    ball((-0.21, 0.012, 0), 0.073)
    tube([(0.33, -0.39, 0), (0.48, -0.59, 0.045)], 0.062)
    tube([(0.435, -0.528, 0.03), (0.84, -1.035, 0.18)], 0.105)
    ball((0.84, -1.035, 0.18), 0.105)


def sports():
    for i in range(2):
        group("product" + str(i), ((2 * i - 1) * 0.9, 0, 0))
        box((0, -0.68, 0), (1.8, 0.72, 1.48), 0.22)
        box((0, -0.69, 0), (1.811, 0.147, 1.526), 0.07, "clay")
        if i:
            continue

        # El ribete comparte vértices y normales con la prenda.
        # Los dos paños se unen exactamente en hombros y costados.
        def jersey(u, v, side):
            neck = max(0, 1 - (u / 0.625) ** 2) ** 0.65
            arm = max(0, (v - 0.6) / 0.4) ** 0.54
            width = 0.588 - 0.044 * sin(pi * v) - 0.13 * arm
            return (
                u * width,
                -0.32
                + v * (1.89 - (0.34 if side > 0 else 0.122) * neck)
                + 0.025 * cos(6 * u) * (1 - v),
                side
                * (
                    0.204
                    + 0.068 * cos(u * pi)
                    + 0.027 * sin(13 * u + v) * (0.95 - v)
                    + 0.055 * (1 - v)
                ),
            )

        us = [2 * t - 1 for t in samples(64)]
        vs = [t * 0.96 for t in samples(32)] + [0.967, 0.975, 0.994, 1]
        for side in [-1, 1]:
            panel = grid(
                [[jersey(u, v, side) for u in us] for v in vs], "fabric", False
            )
            panel.data.materials.append(mats["clay"])
            for face in panel.data.polygons:
                row, col = divmod(face.index, 64)
                if (row >= 33 and 12 <= col < 52) or (
                    row >= 20 and col in [0, 1, 62, 63]
                ):
                    face.material_index = 1
            tube([jersey(u, 0.03, side) for u in us], 0.007, "paper")
        for sign in [-1, 1]:

            def panel_edge(u, v, t):
                a, b = V(jersey(sign * u, v, 1)), V(jersey(sign * u, v, -1))
                return a.lerp(b, t) + V(
                    (sign * 0.019 * sin(pi * t), 0.024 * sin(pi * t), 0)
                )

            shoulder = grid(
                [[panel_edge(u, 1, t) for u in us[52:]] for t in samples(16)],
                "fabric",
                False,
            )
            shoulder.data.materials.append(mats["clay"])
            for face in shoulder.data.polygons:
                if face.index % 12 in [0, 10, 11]:
                    face.material_index = 1
            grid(
                [[panel_edge(1, v, t) for t in samples(12)] for v in vs[:21]],
                "fabric",
                False,
            )
    group("basket", (0.9, 0.375, 0), -0.24)
    ball((0, 0, 0), 0.7, "leather", 64)
    for s in [-1, 1]:
        pts = []
        for t in samples(72):
            q = t * tau
            h = s * (0.689 - 0.27 * cos(q) ** 2)
            r = sqrt(0.694**2 - h * h)
            pts.append((h, r * sin(q), r * cos(q)))
        tube(pts, 0.019, "ink")
    ellipse((0, 0, 0), (0.694, 0, 0), (0, 0, 0.694), 0.018, "ink")
    ellipse((0, 0, 0), (0, 0.694, 0), (0, 0, 0.694), 0.018, "ink")
    group("bow", (0, -0.69, 0.79))
    box((0, 0.01, -0.79), (0.61, 0.715, 1.479), 0.185)
    box((0, 0, -0.79), (0.6, 0.146, 1.525), 0.07, "clay")
    for s in [-1, 1]:
        tube(
            [
                (
                    s * 0.226 * (1 - cos(t * tau)),
                    0.153 * sin(t * tau) + 0.098 * (1 - cos(t * tau)),
                    0.032 * sin(t * tau),
                )
                for t in samples(36)
            ],
            0.038,
        )
        tube([(0, 0, 0), (0.15 * s, -0.16, 0.06), (0.245 * s, -0.34, 0.035)], 0.046)
    ball((0, 0, 0.06), 0.081)
    for i in range(4):
        group("coin" + str(i), (0, -1.52 + i * 0.179, 1.37))
        disk((0, 0, 0), 0.365, 0.172, "clay", 0.035)
        ellipse((0, 0.081, 0), (0.327, 0, 0), (0, 0, 0.327), 0.018)
        if i == 3:
            parent.scale = (0.001,) * 3


def data():
    group("database", (-1.86, -0.98, 0))
    for j in range(3):
        disk((0, 0.411 * j, 0), 0.777, 0.37, "ivory", 0.061)
        if j < 2:
            disk((0, 0.411 * j + 0.207, 0), 0.694, 0.091, "paper")
    group("chart", (1.64, 0.12, -0.33), yaw=-0.45)
    plaque(2.07, 2.96, 0.26, 0.158)
    for i in range(3):
        group("flow" + str(i))
        x = 1.055 + i * 0.503
        y = -0.30 - i * 0.379
        pts = [
            V(
                (
                    -1.73 + (x + 1.31) * t,
                    y
                    + 0.47 * (0.5 - 0.5 * cos(pi * t))
                    - 0.152 * sin(t * tau) * sin(pi * t),
                    -0.03 + 0.21 * sin(pi * t) + t * (0.13 * i + 0.11),
                )
            )
            for t in samples(48)
        ]
        # Codo de sección rectangular con aristas redondeadas.
        pts.extend(
            V(
                (
                    x - 0.42 + 0.42 * sin(t * pi / 2),
                    y + 0.47 + 0.42 * (1 - cos(t * pi / 2)),
                    0.08 + 0.13 * i,
                )
            )
            for t in samples(20)[1:]
        )
        pts.append(V((x, 0.723 + 0.273 * i, 0.08 + 0.13 * i)))
        rows = []
        for j, p in enumerate(pts):
            d = pts[min(len(pts) - 1, j + 1)] - pts[max(j - 1, 0)]
            axis = V((-d.y, d.x, 0)).normalized()
            rows.append(
                [
                    p
                    + axis * (a * 0.083 + 0.046 * cos(q))
                    + V((0, 0, b * 0.093 + 0.046 * sin(q)))
                    for k, (a, b) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)])
                    for q in [(k + t) * pi / 2 for t in samples(4)]
                ]
            )
        end = pts[-1]
        for a in [0.25, 0.52, 0.79, 1.05, 1.31, 1.57]:
            rows.append(
                [
                    end
                    + (p - end) * (1 - 0.36 * (1 - cos(a)))
                    + V((0, 0.046 * sin(a), 0))
                    for p in rows[len(pts) - 1]
                ]
            )
        grid(rows, "clay", True, True)


def fashion():
    group("shirt", (0, 0, -0.36), -0.07, tilt=0.12)
    box((0, -0.41, -0.255), (3.65, 2.2, 0.53), 0.23, "fabric")
    box((0, -0.47, -0.076), (3.64, 1.92, 0.35), 0.169, "fabric")

    def cloth(u, v):
        x = (1.77 - 0.11 * v - 0.23 * v**8) * u
        y = (
            -1.34
            + v * (2.78 - 0.32 * u * u - 0.39 * max(0, 1 - (u / 0.47) ** 2) ** 0.65)
            + 0.022 * cos(u * pi) * (1 - v)
        )
        z = (
            0.293
            + 0.056 * cos(u * 7 + v * 3)
            + 0.082 * sin(16 * u - 6 * v) * v * v
            + 0.055 * sin(u * 23 + v * 8) * abs(u) ** 3
            - 0.196 * abs(u) ** 9
        )
        return (x, y, z)

    grid(
        [[cloth(2 * u - 1, v) for u in samples(72)] for v in samples(40)],
        "fabric",
        False,
    )
    grid(
        [
            [
                V(cloth(2 * t - 1, 0))
                + V((0, -0.136 * sin(v * pi), 0.158 * (cos(v * pi) - 1)))
                for t in samples(64)
            ]
            for v in samples(12)
        ],
        "fabric",
        False,
    )
    for s in [-1, 1]:

        def sleeve(t, u):
            q = u * tau
            return (
                s * (1.21 + 0.54 * t + (0.258 + 0.202 * t) * cos(q)),
                1.09 - 1.24 * t + 0.305 * cos(q) - 0.187 * cos(q) ** 2,
                0.098 + (0.185 + 0.21 * t) * sin(q) + 0.034 * sin(3 * q + 4 * t),
            )

        grid([[sleeve(t, u) for u in samples(44)[:-1]] for t in samples(28)], "fabric")
        for t, r in [(1, 0.041), (0.945, 0.012)]:
            tube([sleeve(t, u) for u in samples(44)], r, "fabric")
        grid(
            [
                [
                    V(cloth(s * (0.4 + 0.6 * t), 1))
                    + V((0, -0.19 * (1 - cos(pi * v)), -0.37 * v))
                    for t in samples(28)
                ]
                for v in samples(18)
            ],
            "fabric",
            False,
        )
        tube([cloth(s, t) for t in samples(36)], 0.067, "fabric")

    def collar(q, h):
        return (
            (0.785 + h) * cos(q),
            1.286 + (0.268 + h) * sin(q),
            0.136 - 0.276 * sin(q),
        )

    grid(
        [
            [
                (
                    0.90 * cos(q) * t,
                    1.256 + 0.286 * sin(q) * t,
                    -0.11 - 0.108 * sin(q) * t + 0.07 * t * t,
                )
                for q in [u * tau for u in samples(64)[:-1]]
            ]
            for t in [0.001, 0.25, 0.5, 0.75, 0.99]
        ],
        "fabric",
        True,
        False,
    )
    for h in [-0.074, 0, 0.074]:
        tube([collar(t * tau, h) for t in samples(72)], 0.06, "fabric", 12)
    for j in range(110):
        tube(
            [
                V(collar(j * tau / 110, h)) + V((0, 0, 0.054))
                for h in [-0.081, 0, 0.081]
            ],
            0.012,
            "fabric",
            5,
        )
    for i in range(4):
        x = (i - 1.5) * 0.958
        group("tag" + str(i), (x, -0.308 + 0.145 * abs(x), 0.401), 0.238 * x)
        plaque(0.813, 1.253, 0.145, 0.085)
        ellipse((0, 0.472, 0.097), (0.071, 0, 0), (0, 0.071, 0), 0.018, "ink", 24)
        tube([(0, 0.471, 0.088), (0, 0.471, 0.107)], 0.058, "ink", 16)
        if i < 2:
            for k in range(6):
                h = 0.078 + k * 0.079
                a = V((-0.256 + k * 0.104, -0.323 + 0.043 * k * (1 - i), 0.115))
                b = a + V((0, h, 0))
                tube([a, b], 0.042)
                ball(a, 0.042)
                ball(b, 0.042)
        elif i == 2:
            ball((-0.236, -0.302, 0.123), 0.062)
            for k in [0.164, 0.32, 0.475]:
                tube(
                    [
                        (
                            -0.236 + k * cos(t * pi / 2),
                            -0.302 + k * sin(t * pi / 2),
                            0.123,
                        )
                        for t in samples(18)
                    ],
                    0.043,
                )
        else:
            for k in range(4):
                tube(
                    [
                        (0.233 * cos(q), -0.046 + 0.233 * sin(q), 0.13)
                        for q in [(k + 0.053 + t * 0.89) * pi / 2 for t in samples(14)]
                    ],
                    0.06,
                    "paper" if k == 2 else "clay",
                )
        group("cord" + str(i))
        end = V(
            (
                x - 0.472 * sin(0.238 * x),
                -0.308 + 0.145 * abs(x) + 0.472 * cos(0.238 * x),
                0.52,
            )
        )
        tube(
            [
                V((0, 0.98, 0.203)) * (1 - t)
                + end * t
                + V((0, -0.066, 0.074)) * sin(pi * t)
                for t in samples(24)
            ],
            0.028,
        )
    group("knot", (0, 0.953, 0.24))
    for k in [-1, 0, 1]:
        ellipse((k * 0.055, 0, 0), (0, 0.112, 0), (0, 0, 0.092), 0.033)


def setup():
    global mats
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = {}
    for key, rgb in dict(
        ivory=(1, 0.79, 0.551),
        paper=(0.72, 0.468, 0.265),
        clay=(0.594, 0.123, 0.042),
        fabric=(1, 0.808, 0.578),
        leather=(0.749, 0.174, 0.049),
        ink=(0.105, 0.026, 0.012),
    ).items():
        mat = bpy.data.materials.new(key)
        mats[key] = mat
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        bs = nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = (*rgb, 1)
        bs.inputs["Roughness"].default_value = 1
        bs.inputs["Specular IOR Level"].default_value = 0
        tex = nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 112
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.34
        bump.inputs["Distance"].default_value = 0.006
        link = mat.node_tree.links.new
        link(nodes.new("ShaderNodeTexCoord").outputs["Object"], tex.inputs["Vector"])
        if key == "fabric":
            weave = nodes.new("ShaderNodeTexWave")
            weave.inputs["Scale"].default_value = 14
            weave.inputs["Distortion"].default_value = 0.6
            link(
                nodes.new("ShaderNodeTexCoord").outputs["Object"],
                weave.inputs["Vector"],
            )
            mix = nodes.new("ShaderNodeMath")
            mix.operation = "ADD"
            link(weave.outputs["Fac"], mix.inputs[0])
            link(tex.outputs["Fac"], mix.inputs[1])
            link(mix.outputs[0], bump.inputs["Height"])
        else:
            link(tex.outputs["Fac"], bump.inputs["Height"])
        link(bump.outputs["Normal"], bs.inputs["Normal"])


def save(name):
    scene = bpy.context.scene
    # Agrupar por articulación para conservar la interacción sin cientos de llamadas de dibujo.
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.convert(target="MESH")
    for g in [obj for obj in scene.objects if obj.type == "EMPTY"]:
        children = list(g.children)
        if not children:
            bpy.data.objects.remove(g, do_unlink=True)
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in children:
            o.select_set(True)
        bpy.context.view_layer.objects.active = children[0]
        if len(children) > 1:
            bpy.ops.object.join()
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(
        filepath=str(out / (name + ".glb")),
        export_format="GLB",
        export_materials="EXPORT",
        export_texcoords=False,
        export_animations=False,
    )
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.max_bounces = 5
    scene.cycles.use_denoising = True
    scene.world = bpy.data.worlds.new("Estudio")
    scene.world.color = (0.18, 0.19, 0.21)

    def aim(o):
        o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()

    for p, w, r in [
        ((-5, -3, 6), 920, 3.15),
        ((4, -3, 1), 99, 4),
        ((1, 2, 4), 155, 4.5),
    ]:
        bpy.ops.object.light_add(type="AREA", location=p)
        o = bpy.context.object
        o.data.energy = w
        o.data.size = r
        aim(o)
    bpy.ops.object.camera_add(location=(-1.25, -12, 3.6))
    scene.camera = bpy.context.object
    aim(scene.camera)
    scene.camera.data.type = "ORTHO"
    scene.camera.data.ortho_scale = 7.32 if name == "live-whisper" else 6.43
    # El ciclorama de estudio queda fuera del GLB.
    floor = min(
        (o.matrix_world @ V(p)).z
        for o in scene.objects
        if o.type == "MESH"
        for p in o.bound_box
    )
    bpy.ops.mesh.primitive_plane_add(size=180, location=(0, 0, floor - 0.012))
    ground = bpy.context.object
    ground.name = "Estudio"
    mat = bpy.data.materials.new("Azul de estudio")
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0.006, 0.018, 0.049, 1)
    shader.inputs["Roughness"].default_value = 0.91
    shader.inputs["Specular IOR Level"].default_value = 0.06
    ground.data.materials.append(mat)
    scene.render.film_transparent = False
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 960
    scene.render.filepath = str(studio / (name + ".png"))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(studio / (name + ".blend")), compress=True)
    if "--render-all" in sys.argv:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "OPTIX"
        for d in prefs.get_devices_for_type("OPTIX"):
            d.use = d.type == "OPTIX"
        scene.cycles.device = "GPU"
        bpy.ops.render.render(write_still=True)


for name, model in [
    ("hm-fashion", fashion),
    ("productos-ofertas", sports),
    ("marketing-crm", phone),
    ("sgpi", research),
    ("bi-olist", data),
    ("live-whisper", wave),
]:
    if "--only" in sys.argv and name != sys.argv[sys.argv.index("--only") + 1]:
        continue
    setup()
    model()
    save(name)
