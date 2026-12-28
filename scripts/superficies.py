"""Texturas originales para el visor. Ejecutar con Blender en segundo plano."""

import bpy
import numpy as np
import subprocess
from pathlib import Path
from shutil import which

repo = Path(__file__).resolve().parents[1]
out = repo / "public" / "esculturas"
tmp = repo / "private" / "alta"
tmp.mkdir(parents=True, exist_ok=True)
encoder = which("basisu") or str(
    repo / "private/tools/node_modules/basisu/bin/win/x64/basisu.exe"
)


def image(name, data, hdr=False):
    h, w = data.shape[:2]
    img = bpy.data.images.new(name, width=w, height=h, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    rgba = np.concatenate((data, np.ones((h, w, 1))), axis=2).astype(np.float32)
    img.pixels.foreach_set(rgba.ravel())
    img.file_format = "HDR" if hdr else "PNG"
    img.filepath_raw = str(out / (name + ".hdr") if hdr else tmp / (name + ".png"))
    img.save()
    if not hdr:
        subprocess.run(
            [
                encoder,
                "-ktx2",
                "-uastc",
                "-linear",
                "-mipmap",
                "-max_threads",
                "2",
                "-file",
                img.filepath_raw,
                "-output_file",
                str(out / (name + ".ktx2")),
            ],
            check=True,
        )


y, x = np.mgrid[0:256, 0:256] * np.pi * 2 / 256
rng = np.random.default_rng(17)
for name in ["arcilla", "algodon"]:
    noise = rng.normal(size=x.shape)
    height = noise * 0.12
    if name == "algodon":
        height += 0.48 * np.cos(26 * x) + 0.33 * np.cos(31 * y + 1.8 * np.cos(26 * x))
    else:
        height += 0.11 * np.sin(17 * x + np.sin(12 * y)) + 0.06 * np.cos(9 * y)
    a, b = [np.roll(height, 1, i) - np.roll(height, -1, i) for i in (1, 0)]
    normals = np.stack([a, b, np.ones_like(a)], axis=2)
    normals /= np.linalg.norm(normals, axis=2, keepdims=True)
    image(name + "-normal", 0.5 + 0.5 * normals)
    shade = np.clip(0.917 + 0.045 * noise + 0.116 * height, 0.57, 1.0)
    image(name + "-tono", np.repeat(shade[:, :, None], 3, axis=2))
# Panorama lineal de estudio con dos ventanas y un reflector cálido.
v, u = np.mgrid[0:128, 0:256]
theta = (u / 256 - 0.5) * 2 * np.pi
phi = (v / 128 - 0.5) * np.pi
dirs = np.stack(
    [np.cos(phi) * np.cos(theta), np.sin(phi), np.cos(phi) * np.sin(theta)], axis=2
)
radiance = np.full(dirs.shape, 0.084)
for axis, power, spread in [
    ((-5, 3, 4), (3.5, 3.04, 2.61), 13),
    ((4, 1, 2), (0.7, 0.74, 0.83), 7),
    ((0, 3, -4), (1.5, 1.27, 1.0), 18),
]:
    cosine = dirs @ (axis / np.linalg.norm(axis))
    radiance += np.maximum(0, cosine[:, :, None]) ** spread * power
image("estudio", radiance, True)
