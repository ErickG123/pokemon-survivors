"""Interiores da Base Âmbar e o cais. As salas ficam ao norte do mapa, fora da vista da praça, e as portas levam até elas."""
import math

import numpy as np

from dungeons import GOLD, mix
from terrain import smooth

FLOOR_Z, WIDE, DEEP = -55.0, 12.0, 8.6
WOOD, DARK, CREAM = (.56, .40, .26), (.36, .25, .18), (.90, .86, .76)
#        id        centro x  tom do piso        parede             faixa
ROOMS = [("lab", -31.0, (.58, .62, .60), (.80, .86, .82), (.26, .45, .44)),
         ("supply", -11.0, (.60, .45, .30), (.86, .76, .58), (.50, .34, .56)),
         ("clinic", 9.0, (.84, .84, .78), (.93, .90, .84), (.76, .40, .33))]
PADS = [(x, FLOOR_Z, 9.5, 0) for _, x, *_ in ROOMS]


def keep_out(x, z):
    """Nada de vegetação perto das salas nem na frente delas."""
    return z < FLOOR_Z + 17


def furnish(w):
    k, r = w.k, w.k.rng
    x_half, z_half = WIDE / 2, DEEP / 2

    def floor(x, z, blend, mid, fine):
        blend((.09, .09, .11), smooth(FLOOR_Z + 17, FLOOR_Z + 12, z))
        for name, cx, tone, _, trim in ROOMS:
            e = np.minimum(x_half - np.abs(x - cx), z_half - np.abs(z - FLOOR_Z))
            m = smooth(-.05, .05, e)
            blend(tone, m)
            if name == "clinic":
                check = (np.floor(x / 1.1) + np.floor(z / 1.1)) % 2
                blend((.72, .78, .74), m * check * .7)
            else:
                plank = np.floor(z / .55)
                blend(mix(tone, (0, 0, 0), .2), m * smooth(.07, .02, np.abs((z / .55) % 1 - .5) * .55) * .0 + m * smooth(.05, .02, np.minimum((z / .55) % 1, 1 - (z / .55) % 1) * .55) * .8)
                blend(mix(tone, (1, 1, 1), .16), m * (np.sin(plank * 12.9) > .3) * .5)
            # tapete e luz da porta
            rug = np.minimum(2.6 - np.abs(x - cx), 1.7 - np.abs(z - FLOOR_Z - .6))
            blend(trim, smooth(0, .06, rug) * .85)
            blend(CREAM, smooth(.08, .03, np.abs(rug - .25)) * .8)
            blend((1, .92, .70), smooth(1.5, .2, np.abs(x - cx)) * smooth(z_half - 3, z_half, z - FLOOR_Z) * m * .4)
    w.decals.append(floor)
    for name, cx, _, wall, trim in ROOMS:
        north, south = FLOOR_Z - z_half, FLOOR_Z + z_half
        # paredes: fundo alto, laterais em corte e rodapé baixo ao sul, para a câmera ver tudo
        k.box(cx, -.1, north - .2, WIDE + .8, 2.9, .4, wall, bevel=.05)
        k.box(cx, 2.75, north - .2, WIDE + 1, .2, .6, trim, bevel=.05)
        for sx in (-1, 1):
            k.box(cx + sx * (x_half + .2), -.1, FLOOR_Z, .4, 1.5, DEEP + .4, wall, bevel=.05)
            k.box(cx + sx * (x_half + .2), 1.35, FLOOR_Z, .55, .16, DEEP + .6, trim, bevel=.04)
            k.box(cx + sx * 3.9, -.1, south + .2, WIDE / 2 - 1.7, .55, .4, trim, bevel=.05)
            k.box(cx + sx * 1.25, -.1, south + .2, .3, 1.5, .5, DARK, bevel=.05)
        n = 18
        for i in range(n + 1):
            for z in (north, south):
                w.hit(cx - x_half + WIDE * i / n, z + (-.3 if z == north else .3), .5, "wall")
        for i in range(14):
            for sx in (-1, 1):
                w.hit(cx + sx * (x_half + .3), north + DEEP * i / 13, .5, "wall")
        for wx in (-3.6, 3.6):  # janelas
            k.box(cx + wx, 1.2, north + .04, 1.7, 1.1, .12, DARK, bevel=.03)
            k.box(cx + wx, 1.28, north + .1, 1.5, .94, .08, (.66, .86, .94), top=(.9, .97, 1), bevel=.02)
        {"lab": lab, "supply": supply, "clinic": clinic}[name](w, k, r, cx, north)
        w.rooms.append({"id": name, "x": cx, "z": FLOOR_Z, "w": WIDE, "d": DEEP})


def counter(w, k, x, z, width, wood, top):
    k.box(x, -.05, z, width, .85, .8, wood, bevel=.05)
    k.box(x, .8, z, width + .2, .12, .95, top, bevel=.04)
    n = max(1, int(width / .8))
    for i in range(n + 1):
        w.hit(x - width / 2 + width * i / n, z, .55, "building")
    k.shade(x, z, width / 2, .3)


def shelf(w, k, r, x, z, tones, width=2.2):
    k.box(x, 0, z, width, 2.1, .5, DARK, bevel=.04)
    for q in range(3):
        k.box(x, .3 + q * .62, z + .1, width - .16, .06, .5, WOOD, bevel=.01)
        for i in range(int(width / .26) - 1):
            h = r.uniform(.24, .44)
            k.box(x - width / 2 + .3 + i * .26, .36 + q * .62, z + .16, .18, h, .26, r.choice(tones), bevel=.02)
    for dx in (-width / 3, 0, width / 3):
        w.hit(x + dx, z, .5, "building")


def person(w, k, x, z, coat, hair):
    """Atendente: figura simples do próprio kit, sem semelhança com personagem existente."""
    k.column(x, 0, z, .26, .2, .75, mix(coat, (0, 0, 0), .35), 8)
    k.column(x, .6, z, .3, .22, .62, coat, 9)
    k.blob(x, 1.42, z, .23, .25, .22, (.88, .68, .52), 1, .02)
    k.blob(x, 1.54, z - .05, .26, .2, .24, hair, 1, .06)
    k.shade(x, z, .35, .3)
    w.hit(x, z, .4, "building")


def lab(w, k, r, x, north):
    counter(w, k, x, north + 2.2, 4.2, (.40, .52, .52), CREAM)
    person(w, k, x, north + 1.2, (.92, .92, .88), (.30, .20, .16))
    shelf(w, k, r, x - 4.4, north + .6, [(.30, .50, .52), (.80, .62, .36), (.60, .34, .32)])
    shelf(w, k, r, x + 4.4, north + .6, [(.50, .66, .44), (.86, .80, .60), (.36, .40, .58)])
    for i, c in enumerate(((.46, .82, .74), (.92, .70, .36), (.72, .54, .86))):  # frascos
        k.column(x - 1.3 + i * .5, .92, north + 2.2, .12, .09, .34, c, 8)
    k.box(x + 1.1, .92, north + 2.2, .9, .06, .6, (.94, .92, .84), yaw=.15, bevel=.01)
    # tanque de observação com planta
    k.column(x - 4.4, 0, FLOOR_Z + 1.4, .8, .8, .35, (.36, .46, .48), 12)
    k.leaves(x - 4.4, .8, FLOOR_Z + 1.4, .5, .5, 14, (.40, .66, .34), .3, 0)
    k.column(x - 4.4, 1.7, FLOOR_Z + 1.4, .8, .7, .16, (.36, .46, .48), 12)
    w.hit(x - 4.4, FLOOR_Z + 1.4, .95, "building")
    k.box(x + 4.5, 0, FLOOR_Z + 1.2, 1.4, .75, 2.0, WOOD, bevel=.05)
    k.box(x + 4.5, .76, FLOOR_Z + 1.2, 1.0, .04, 1.4, (.82, .78, .60), yaw=.1, bevel=.01)
    w.hit(x + 4.5, FLOOR_Z + .7, .8, "building")
    w.hit(x + 4.5, FLOOR_Z + 1.7, .8, "building")


def supply(w, k, r, x, north):
    counter(w, k, x, north + 2.2, 4.6, WOOD, (.76, .58, .38))
    person(w, k, x + .4, north + 1.2, (.52, .40, .62), (.62, .36, .22))
    fruit = [(.34, .54, .88), (.95, .58, .70), (.96, .80, .34), (.50, .72, .40)]
    for sx in (-4.4, 4.4):
        shelf(w, k, r, x + sx, north + .6, fruit)
    for i in range(3):  # caixas de fruta
        cx, cz = x - 4.6, FLOOR_Z - .2 + i * 1.25
        k.box(cx, 0, cz, 1.3, .5, .95, (.62, .44, .27), bevel=.04)
        for q in range(8):
            k.blob(cx - .42 + (q % 4) * .28, .54, cz - .2 + (q // 4) * .38, .15, .14, .15, fruit[i], 0, .02, light=.2)
        w.hit(cx, cz, .75, "building")
        k.shade(cx, cz, .7, .2)
    for cx, cz in ((x + 4.8, FLOOR_Z + 2.4), (x + 4.3, FLOOR_Z + 1.3)):
        k.tube([(cx, 0, cz), (cx, .45, cz), (cx, .95, cz)], [.36, .44, .36], (.50, .35, .22), 10)
        w.hit(cx, cz, .5, "building")
    k.column(x - 1.4, .92, north + 2.2, .2, .2, .06, GOLD, 10)


def clinic(w, k, r, x, north):
    counter(w, k, x, north + 2.2, 3.6, (.92, .90, .84), (.62, .78, .58))
    person(w, k, x, north + 1.2, (.76, .90, .82), (.18, .16, .20))
    shelf(w, k, r, x - 4.4, north + .6, [(.92, .94, .92), (.76, .40, .33), (.62, .80, .70)])
    for sx, z in ((-4.4, .4), (-4.4, 2.6), (4.4, .4), (4.4, 2.6)):  # leitos
        cx, cz = x + sx, FLOOR_Z + z
        k.box(cx, .1, cz, 2.1, .35, 1.2, (.80, .74, .64), bevel=.05)
        k.box(cx, .42, cz, 2.0, .16, 1.1, (.96, .96, .93), bevel=.06)
        k.box(cx - math.copysign(.7, sx) * -1, .55, cz, .5, .14, .8, (.70, .84, .90), bevel=.06)
        for dx in (-.6, .6):
            w.hit(cx + dx, cz, .62, "building")
        k.shade(cx, cz, 1, .2)
    # folha da clínica na parede
    k.blob(x, 2.0, north + .12, .42, .3, .06, (.46, .74, .40), 1, 0)


def ferry(k, x, z, color=(.30, .52, .58)):
    """Barca de travessia, amarrada ao cais."""
    for i, (w_, dx) in enumerate(((1.0, -1.9), (1.7, -1.2), (2.0, 0), (1.7, 1.2), (1.0, 1.9))):
        k.box(x + dx, -.45, z, 1.0, .7, w_, mix(color, (0, 0, 0), .06 * (i % 2)), bevel=.12)
        k.box(x + dx, .22, z, 1.0, .1, w_ + .14, (.90, .84, .70), bevel=.03)
    k.box(x + .3, .28, z, 1.5, .95, 1.1, CREAM, bevel=.06)
    k.box(x + .3, 1.2, z, 1.8, .14, 1.4, color, bevel=.05)
    k.box(x + .3, .62, z + .57, 1.0, .36, .06, (.62, .84, .92), bevel=.02)
    k.tube([(x - 1.2, .2, z), (x - 1.2, 2.5, z)], [.07, .05], DARK, 6)
    k.box(x - .8, 2.1, z, .8, .4, .05, (.93, .74, .34), bevel=.02)
