"""Objetos com estado (baú aberto ou fechado, amostras por bioma), no mesmo kit e material dos cenários.

Cada malha fica na origem; o renderer posiciona nos pontos do manifesto.
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_mesh import make, material  # noqa: E402
from meshkit import Kit  # noqa: E402
from pack_glb import pack  # noqa: E402

out = Path(sys.argv[sys.argv.index("--") + 1])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
WOOD, IRON, GOLD, GLOW = (.52, .34, .20), (.30, .34, .36), (.93, .72, .30), (1, .86, .42)


def cache(k, opened):
    for x in (-.42, .42):
        k.box(x, -.04, 0, .14, .12, .74, IRON, bevel=.02)
    k.box(0, .04, 0, 1.12, .46, .74, WOOD, bevel=.05)
    for x in (-.38, .38):
        k.box(x, .03, 0, .12, .49, .79, IRON, bevel=.03)
    if opened:
        k.box(0, .5, -.42, 1.14, .12, .62, WOOD, tilt=1.15, bevel=.04)
        for x in (-.38, .38):
            k.box(x, .5, -.44, .13, .14, .64, IRON, tilt=1.15, bevel=.03)
        k.box(0, .44, 0, .92, .05, .54, (.22, .15, .10), bevel=.01)
    else:
        k.tube([(-.57, .5, 0), (.57, .5, 0)], [.37, .37], WOOD, 12, smooth=False)
        for x in (-.38, .38):
            k.tube([(x - .06, .5, 0), (x + .06, .5, 0)], [.395, .395], IRON, 12, smooth=False)
        k.box(0, .34, .38, .22, .26, .07, GOLD, bevel=.03)
        k.box(0, .4, .42, .07, .1, .03, IRON, bevel=.01)


def sample(k, kind, picked):
    k.blob(0, .03, 0, .5, .1, .42, (.42, .32, .22) if kind != "caldera" else (.24, .21, .25), 1, .1)
    if kind == "forest":
        for i in range(5):
            a = i * math.tau / 5
            tip = (math.cos(a) * .42, .5 if not picked else .16, math.sin(a) * .34)
            k.tube([(0, .05, 0), (tip[0] * .5, tip[1] * .7, tip[2] * .5), tip], [.05, .04, .02], (.30, .52, .24), 5, sway=.25)
            k.leaves(tip[0] * .7, tip[1] * .7, tip[2] * .7, .16, .1, 5, (.40, .66, .30), .17, .25)
        if not picked:
            for i in range(5):
                a = i * math.tau / 5
                k.blob(math.cos(a) * .42, .56, math.sin(a) * .34, .12, .15, .12, GLOW, 1, .05, .3, light=.3)
    elif kind == "coast":
        for i in range(3 if picked else 6):
            a = i * math.tau / 6 + .3
            h = .28 if picked else .62
            k.tube([(math.cos(a) * .12, .05, math.sin(a) * .1), (math.cos(a) * .3, h * .7, math.sin(a) * .24), (math.cos(a) * .36, h, math.sin(a) * .3)],
                   [.09, .07, .05], (.92, .47, .44), 6, tipcolor=(1, .84, .62) if not picked else None)
        if not picked:
            k.blob(0, .22, .1, .17, .17, .17, (1, .96, .78), 1, .02, light=.4)
    else:
        tone = (1, .50, .20) if kind == "caldera" else (.52, .72, .98)
        for i in range(2 if picked else 6):
            a = i * math.tau / 6
            r, h = (.0, .85) if i == 0 else (.27, .5)
            h *= .35 if picked else 1
            k.tube([(math.cos(a) * r, .02, math.sin(a) * r), (math.cos(a) * r * 1.5, h * .75, math.sin(a) * r * 1.4), (math.cos(a) * r * 1.7, h, math.sin(a) * r * 1.6)],
                   [.13, .11, .01], tone, 6, tipcolor=(1, .92, .75), smooth=False)


mat = material("Props")
for name, build in [("Cache_Closed", lambda k: cache(k, False)), ("Cache_Open", lambda k: cache(k, True))] + [
        (f"Sample_{b}_{s}", lambda k, b=b, s=s: sample(k, b, s == "Picked")) for b in ("forest", "coast", "caldera", "observatory") for s in ("Ready", "Picked")]:
    k = Kit(7, lambda x, z: 0)
    build(k)
    make(name, np.concatenate(k.v), k.f, k.smooth, mat, np.stack([np.zeros(k.n), 1 - np.concatenate(k.s)], 1), np.concatenate(k.c))
bpy.ops.export_scene.gltf(filepath=str((out / "interactives.glb").resolve()), export_format="GLB", export_yup=True, export_vertex_color="ACTIVE",
                          export_active_vertex_color_when_no_material=True, export_animations=False)
pack(out / "interactives.glb")
print("GENERATED interactives", (out / "interactives.glb").stat().st_size)
