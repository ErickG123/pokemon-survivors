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
from blender_mesh import make, material  # noqa: E402
from biomes import EXIT, SPAWN, WORLDS, World  # noqa: E402
from meshkit import Kit  # noqa: E402
from pack_glb import pack  # noqa: E402
from pois import grass_zones, place  # noqa: E402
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

world = World(Kit, args.seed)
world.finish = lambda: None
world.biome = cfg["biome"]
WORLDS[layout](world)
BOUNDS = world.bounds
CHART = [-39, 21, -39, 39]  # o minimapa mostra só o lado de fora
pixels = world.finish_paint(args.texture)
world.finish()  # grama usa a cor já pintada do chão
t, kit = world.t, world.k
grass = grass_zones(world, SPAWN, world.exit, BOUNDS)
for g in grass:
    n, rng = int(g["r"] ** 2 * 11), kit.rng
    for _ in range(n):
        a, d = rng.uniform(0, 6.283), g["r"] * rng.random() ** .5
        x, z = g["x"] + np.cos(a) * d, g["z"] + np.sin(a) * d
        if world.t.height(x, z) > -.1:
            c = t.sample(x, z)
            kit.tuft(x, z, rng.uniform(1.9, 2.6) * (1.1 - .35 * d / g["r"]), tuple(v * .72 for v in c), tuple(min(1, v * 1.35 + .1) for v in c), 6)

bpy.ops.wm.read_factory_settings(use_empty=True)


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
    make("Environment_Water", wv, quads, [True] * len(quads), material("Lava" if layout in ("caldera", "ember") else "Water", color=(.1, .4, .45)),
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
crop = pixels[int((CHART[2] + HALF) * k):int((CHART[3] + HALF) * k), int((CHART[0] + HALF) * k):int((CHART[1] + HALF) * k)]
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
pois = place(world, SPAWN, world.exit, BOUNDS, grass) + world.extra
manifest = {
    "schemaVersion": 1, "worldVersion": 7, "id": cfg["id"], "seed": args.seed, "generator": "field-atlas-v3",
    "biome": cfg["biome"], "layout": layout, "category": args.category, "blender": bpy.app.version_string,
    "units": "meters", "axes": "glTF Y-up; world x=Blender x, world z=-Blender y",
    "license": "Original procedural geometry", "visualStatus": "reviewed-in-browser",
    "colliders": world.colliders, "bounds": BOUNDS,
    "spawn": {"x": SPAWN[0], "z": SPAWN[1]}, "objective": {"x": ox, "z": oz}, "exit": {"x": world.exit[0], "z": world.exit[1]},
    "terrain": t.export_field(BOUNDS), "decks": world.decks,
    "liquid": "lava" if layout in ("caldera", "ember") else "water",
    "paths": [{"width": w, "points": [{"x": round(float(q[0]), 1), "z": round(float(q[1]), 1)} for q in pts[::4]] + [{"x": round(float(pts[-1][0]), 1), "z": round(float(pts[-1][1]), 1)}]} for pts, w in t.paths],
    "landmarks": world.landmarks, "pois": pois,
    **({"grass": grass} if grass else {}), **({"gates": world.gates} if world.gates else {}), **({"anchors": world.anchors} if world.anchors else {}),
    **({"hazards": world.hazards} if world.hazards else {}), **({"indoor": True} if world.indoor else {}), **({"vents": world.vents} if world.vents else {}), **({"winds": world.winds} if world.winds else {}),
    **({"rooms": world.rooms, "chart": CHART} if world.rooms else {}),
}
manifest["sha256"] = hashlib.sha256((out / "forest.glb").read_bytes()).hexdigest()
(out / "manifest.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf8")
print("GENERATED", out, "vertices", kit.n, "faces", len(kit.f), "colliders", len(world.colliders), "bytes", (out / "forest.glb").stat().st_size)
