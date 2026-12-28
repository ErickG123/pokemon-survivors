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


def berry(k, picked):
    k.bush(0, 0, 1.25, [(.26, .48, .24), (.34, .56, .28), (.42, .64, .32)])
    for i in range(0 if picked else 11):
        a, r_ = i * 2.4, .28 + .05 * (i % 4)
        k.blob(math.cos(a) * r_ * 1.5, .38 + .07 * (i % 5), math.sin(a) * r_ + .28, .13, .14, .13, [(.34, .54, .88), (.95, .58, .70), (.96, .80, .34)][i % 3], 1, .02, .15, light=.25)


def herb(k, picked):
    k.blob(0, .02, 0, .55, .08, .42, (.30, .26, .20), 1, .1)
    for i in range(7):
        a = i * math.tau / 7
        h = .22 if picked else .62
        tip = (math.cos(a) * .3, h, math.sin(a) * .24)
        k.tube([(math.cos(a) * .1, .04, math.sin(a) * .08), tip], [.04, .02], (.30, .50, .30), 5, sway=.25)
        if not picked:
            k.leaves(tip[0], tip[1], tip[2], .14, .16, 5, (.48, .74, .52), .16, .25)
            if i % 2 == 0:
                k.blob(tip[0], tip[1] + .12, tip[2], .08, .1, .08, (.82, .70, .98), 0, .05, .3, light=.35)


def ore(k, picked):
    for x, z, s_ in ((-.35, 0, .62), (.3, -.1, .75), (0, .28, .5)):
        k.rock(x, z, s_, (.42, .42, .48))
    if not picked:
        for i, (x, y, z) in enumerate(((-.3, .4, .25), (.1, .62, .1), (.42, .42, .22), (.02, .3, .52), (-.1, .72, -.1))):
            k.crystal(x, y - .1, z, .42, [(.62, .88, .94), (.94, .76, .40)][i % 2])


def buoy(k):
    k.blob(0, .0, 0, .2, .2, .2, (.92, .40, .30), 1, 0, light=.1)
    k.blob(0, .1, 0, .17, .16, .17, (.98, .96, .90), 1, 0, light=.1)
    k.tube([(0, .2, 0), (0, .5, 0)], [.03, .02], (.36, .26, .18), 5)


def sign(k, read):
    k.box(0, -.08, 0, 1.2, .24, .7, (.40, .41, .48), bevel=.08)
    k.box(0, .12, 0, .92, 1.25, .26, (.56, .57, .64), tilt=-.08, bevel=.2)
    glow = (.98, .86, .52) if read else (.42, .44, .54)
    for i, (w_, y) in enumerate(((.5, 1.0), (.62, .78), (.42, .56))):
        k.box(0, y, .17 - .02 * i, w_, .08, .06, glow, tilt=-.08, bevel=.02)


def lantern(k, lit):
    stone = (.50, .51, .58)
    k.box(0, -.08, 0, .8, .3, .8, stone, bevel=.1)
    k.column(0, .2, 0, .17, .13, .8, stone, 8)
    k.box(0, .98, 0, .66, .12, .66, stone, bevel=.05)
    for x in (-.25, .25):
        for z in (-.25, .25):
            k.box(x, 1.08, z, .09, .48, .09, (.24, .26, .30), bevel=.02)
    k.blob(0, 1.3, 0, .19, .24, .19, (1, .84, .46) if lit else (.24, .26, .34), 1, .03, .1 if lit else 0, light=.55 if lit else 0)
    k.box(0, 1.55, 0, .86, .16, .86, (.30, .32, .42), bevel=.12)
    k.box(0, 1.7, 0, .46, .16, .46, (.34, .36, .46), bevel=.12)


def crystal(k, lit):
    c, tip = ((.40, .92, 1), (.95, 1, 1)) if lit else ((.30, .40, .54), (.46, .56, .68))
    k.blob(0, .02, 0, .8, .16, .62, (.24, .26, .34), 1, .1)
    for i in range(6):
        a = i * math.tau / 6
        r_, h = (0, 1.9) if i == 0 else (.4, 1.0 + .16 * (i % 3))
        k.tube([(math.cos(a) * r_, .0, math.sin(a) * r_ * .8), (math.cos(a) * r_ * 1.25, h * .72, math.sin(a) * r_), (math.cos(a) * r_ * 1.35, h, math.sin(a) * r_ * 1.05)], [.24, .2, .02], c, 6, tip, smooth=False)


def gate(k):
    iron, gold = (.24, .26, .32), (.88, .70, .34)
    for i in range(9):
        x = -1.7 + i * .425
        k.tube([(x, -.1, 0), (x, 2.0 + .35 * math.sin((i + .5) / 9 * math.pi), 0)], [.055, .05], iron, 6)
        k.blob(x, 2.1 + .35 * math.sin((i + .5) / 9 * math.pi), 0, .07, .13, .07, gold, 0, 0)
    for y in (.35, 1.25):
        k.box(0, y, 0, 3.7, .13, .12, iron, bevel=.02)
    k.blob(0, 1.3, .1, .26, .26, .1, gold, 1, 0)


def lever(k, used):
    k.box(0, -.08, 0, 1.0, .42, .8, (.44, .54, .56), bevel=.1)
    k.column(0, .3, 0, .26, .26, .2, (.80, .66, .36), 10)
    d = -.55 if used else .55
    k.tube([(0, .42, 0), (d, 1.25, 0)], [.07, .06], (.30, .34, .38), 6)
    k.blob(d, 1.3, 0, .16, .16, .16, (.42, .86, .92), 1, .0, light=.4)


def dial(k, used):
    """Disco de direção: a seta aponta para o norte na posição zero; o renderer gira a malha."""
    k.column(0, -.05, 0, 1.0, .92, .3, (.58, .58, .62), 14)
    k.column(0, .24, 0, .78, .78, .1, (.80, .76, .66), 14)
    k.box(0, .32, .06, .16, .08, .9, (.88, .52, .28), bevel=.02)
    k.tube([(-.3, .37, -.3), (0, .37, -.66), (.3, .37, -.3)], [.07, .08, .07], (.95, .62, .30), 5)
    for i in range(4):
        a = i * math.tau / 4
        k.blob(math.sin(a) * .6, .36, -math.cos(a) * .6, .06, .05, .06, (.98, .92, .70), 0, 0, light=.3)


def valve(k, shut):
    k.box(0, -.08, 0, .9, .5, .7, (.34, .28, .30), bevel=.08)
    k.tube([(0, .3, 0), (0, .95, 0)], [.12, .1], IRON, 8)
    rim = (.44, .52, .56) if shut else (.92, .38, .20)
    n = 12
    k.tube([(math.cos(i * math.tau / n) * .46, .98 + math.sin(i * math.tau / n) * .40, .16) for i in range(n + 1)], [.07] * (n + 1), rim, 6, cap=False)
    for i in range(3):
        a = i * math.pi / 3 + (.5 if shut else 0)
        k.tube([(math.cos(a) * .44, .98 + math.sin(a) * .38, .16), (-math.cos(a) * .44, .98 - math.sin(a) * .38, .16)], [.04, .04], rim, 5)
    k.blob(0, .98, .2, .1, .1, .08, GOLD, 0, 0)


def flood(k):
    """Passagem alagada: lâmina de água entre dois marcos."""
    for x in (-1.75, 1.75):
        k.column(x, -.1, 0, .22, .16, 1.1, (.50, .60, .60), 8)
    for i in range(9):
        x = -1.55 + i * .39
        k.blob(x, .12, .1 * (i % 2), .34, .34 + .08 * (i % 3), .55, [(.22, .62, .74), (.34, .74, .82)][i % 2], 1, .1, light=.25)
        k.blob(x + .1, .42, .22, .13, .08, .13, (.90, .98, 1), 0, .1, light=.4)


mat = material("Props")
singles = [("Buoy_Ready", buoy), ("Gate_Closed", gate), ("Flood_Closed", flood)]
pairs = [("Berry", berry), ("Herb", herb), ("Ore", ore), ("Sign", sign), ("Lantern", lantern), ("Crystal", crystal), ("Lever", lever), ("Dial", dial), ("Valve", valve)]
for name, build in singles + [(f"{n}_{s}", lambda k, f=f, s=s: f(k, s == "Used")) for n, f in pairs for s in ("Ready", "Used")] + [("Cache_Closed", lambda k: cache(k, False)), ("Cache_Open", lambda k: cache(k, True))] + [
        (f"Sample_{b}_{s}", lambda k, b=b, s=s: sample(k, b, s == "Picked")) for b in ("forest", "coast", "caldera", "observatory") for s in ("Ready", "Picked")]:
    k = Kit(7, lambda x, z: 0)
    build(k)
    make(name, np.concatenate(k.v), k.f, k.smooth, mat, np.stack([np.zeros(k.n), 1 - np.concatenate(k.s)], 1), np.concatenate(k.c))
bpy.ops.export_scene.gltf(filepath=str((out / "interactives.glb").resolve()), export_format="GLB", export_yup=True, export_vertex_color="ACTIVE",
                          export_active_vertex_color_when_no_material=True, export_animations=False)
pack(out / "interactives.glb")
print("GENERATED interactives", (out / "interactives.glb").stat().st_size)
