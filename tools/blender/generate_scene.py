"""Gera um mundo jogável: GLB + manifesto. Executado pelo Blender em modo headless.

Fluxo: biomes.py compõe → terrain.py define relevo e pinta o chão → meshkit.py funde a geometria
→ aqui a malha vira GLB e o manifesto publica colisores, campo de altura, pontes e marcos.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from biomes import EXIT, SPAWN, WORLDS, World  # noqa: E402
from meshkit import Kit  # noqa: E402
from pack_glb import pack  # noqa: E402
from terrain import HALF, WATER_Y  # noqa: E402

p = argparse.ArgumentParser()
p.add_argument("--config", required=True)
p.add_argument("--output", required=True)
p.add_argument("--seed", type=int, required=True)
p.add_argument("--category", default="scene")
p.add_argument("--texture", type=int, default=2048)
args = p.parse_args(sys.argv[sys.argv.index("--") + 1:])
cfg = json.loads(Path(args.config).read_text(encoding="utf8"))
layout = cfg.get("variants", {}).get(str(args.seed), cfg["biome"])
assert layout in WORLDS and cfg["dimensions"] == {"width": 80, "depth": 80}
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
BOUNDS = [-39, 21, -39, 39]

world = World(Kit, args.seed)
world.finish = lambda: None
WORLDS[layout](world)
pixels = world.finish_paint(args.texture)
world.finish()  # grama usa a cor já pintada do chão
t, kit = world.t, world.k

bpy.ops.wm.read_factory_settings(use_empty=True)


def to_blender(v):
    v = np.asarray(v, float)
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)


def make(name, verts, faces, smooth, material, uv, color=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(to_blender(verts).tolist(), [], faces)
    mesh.polygons.foreach_set("use_smooth", smooth)
    loops = np.empty(len(mesh.loops), int)
    mesh.loops.foreach_get("vertex_index", loops)
    layer = mesh.uv_layers.new(name="UVMap")
    layer.data.foreach_set("uv", np.asarray(uv, np.float32)[loops].ravel())
    if color is not None:
        rgba = np.concatenate([color, np.ones((len(color), 1))], 1).astype(np.float32)
        attr = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
        attr.data.foreach_set("color", rgba.ravel())
        mesh.color_attributes.active_color = attr
    mesh.materials.append(material)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def material(name, image=None, color=(.5, .5, .5)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 1
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    if image:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        m.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return m


# chão
n, g = t.n, t.grid
gx, gz = np.meshgrid(t.ax, t.ax)
ground = np.stack([gx.ravel(), g.ravel(), gz.ravel()], 1)
i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1))
a = (j * n + i).ravel()
tris = np.concatenate([np.stack([a, a + 1 + n, a + 1], 1), np.stack([a, a + n, a + n + 1], 1)])
img = bpy.data.images.new("ground", args.texture, args.texture, alpha=False)
rgba = np.ones((args.texture, args.texture, 4), np.float32)
rgba[..., :3] = pixels[::-1]
img.pixels.foreach_set(rgba.ravel())
img.file_format = "JPEG"
img.pack()
uv = np.stack([(ground[:, 0] + HALF) / (2 * HALF), 1 - (ground[:, 2] + HALF) / (2 * HALF)], 1)
make("Environment_Ground", ground, tris.tolist(), [True] * len(tris), material("Ground", img), uv)

# água: só as células abaixo da margem; a cor vermelha do vértice guarda a profundidade
low = g < WATER_Y + .16
cell = low[:-1, :-1] | low[1:, :-1] | low[:-1, 1:] | low[1:, 1:]
if cell.any():
    jj, ii = np.nonzero(cell)
    ids = np.unique(np.concatenate([(jj + dj) * n + ii + di for dj in (0, 1) for di in (0, 1)]))
    remap = {int(v): q for q, v in enumerate(ids)}
    quads = [[remap[int(v)] for v in (c, c + n, c + n + 1, c + 1)] for c in (jj * n + ii)]
    wv = ground[ids].copy()
    depth = np.clip((WATER_Y - wv[:, 1]) / .36, 0, 1)
    wv[:, 1] = WATER_Y
    make("Environment_Water", wv, quads, [True] * len(quads), material("Lava" if layout == "caldera" else "Water", color=(.1, .4, .45)),
         np.zeros((len(wv), 2)), np.stack([depth, depth, depth], 1))

# geometria fundida
make("Environment_Props", np.concatenate(kit.v), kit.f, kit.smooth, material("Props"),
     np.stack([np.zeros(kit.n), 1 - np.concatenate(kit.s)], 1), np.concatenate(kit.c))

bpy.ops.wm.save_as_mainfile(filepath=str((out / "forest.blend").resolve()), compress=True)
bpy.ops.export_scene.gltf(filepath=str((out / "forest.glb").resolve()), export_format="GLB", export_yup=True,
                          export_image_format="JPEG", export_image_quality=88, export_vertex_color="ACTIVE",
                          export_active_vertex_color_when_no_material=True, export_animations=False)
pack(out / "forest.glb")

# minimapa: recorte da mesma pintura, nos limites jogáveis
k = args.texture / (2 * HALF)
crop = pixels[int((BOUNDS[2] + HALF) * k):int((BOUNDS[3] + HALF) * k), int((BOUNDS[0] + HALF) * k):int((BOUNDS[1] + HALF) * k)]
f = 3
crop = crop[:crop.shape[0] // f * f, :crop.shape[1] // f * f]
crop = crop.reshape(crop.shape[0] // f, f, crop.shape[1] // f, f, 3).mean((1, 3))
chart = bpy.data.images.new("chart", crop.shape[1], crop.shape[0], alpha=False)
rgba = np.ones((*crop.shape[:2], 4), np.float32)
rgba[..., :3] = crop[::-1]
chart.pixels.foreach_set(rgba.ravel())
chart.file_format = "JPEG"
chart.save(filepath=str((out / "map.jpg").resolve()), quality=82)

ox, oz = world.objective
# A base da relíquia é sólida. Entra por último para não alterar o sorteio da vegetação.
world.hit(ox, oz, world.pedestal * .55, "relic")
manifest = {
    "schemaVersion": 1, "worldVersion": 4, "id": cfg["id"], "seed": args.seed, "generator": "field-atlas-v3",
    "biome": cfg["biome"], "layout": layout, "category": args.category, "blender": bpy.app.version_string,
    "units": "meters", "axes": "glTF Y-up; world x=Blender x, world z=-Blender y",
    "license": "Original procedural geometry", "visualStatus": "reviewed-in-browser",
    "colliders": world.colliders, "bounds": BOUNDS,
    "spawn": {"x": SPAWN[0], "z": SPAWN[1]}, "objective": {"x": ox, "z": oz}, "exit": {"x": EXIT[0], "z": EXIT[1]},
    "terrain": t.export_field(BOUNDS), "decks": world.decks,
    "liquid": "lava" if layout == "caldera" else "water",
    "paths": [{"width": w, "points": [{"x": round(float(q[0]), 1), "z": round(float(q[1]), 1)} for q in pts[::4]] + [{"x": round(float(pts[-1][0]), 1), "z": round(float(pts[-1][1]), 1)}]} for pts, w in t.paths],
    "landmarks": world.landmarks,
}
manifest["sha256"] = hashlib.sha256((out / "forest.glb").read_bytes()).hexdigest()
(out / "manifest.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf8")
print("GENERATED", out, "vertices", kit.n, "faces", len(kit.f), "colliders", len(world.colliders), "bytes", (out / "forest.glb").stat().st_size)
