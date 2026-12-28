"""Segunda leva de incursões: cripta, fornalha, santuário e câmara. Cada uma tem planta e mecanismo próprios."""
import math

import numpy as np

from dungeons import CAVE, GOLD, IRON, PALE, SLATE, VOID, block_line, candelabrum, device, mix, rooms, split_wall, stained_glass, window_light
from terrain import dist_poly, noise, smooth

DEEP_SEA = dict(VOID, base=(.05, .10, .14), dark=(.04, .08, .12), light=(.07, .13, .17), warm=(.06, .11, .14), cliff=(.05, .10, .14), edge=(.05, .10, .14), path=(.05, .10, .14),
                path_light=(.05, .10, .14), pebble=(.05, .10, .14), shore=(.24, .40, .42), wet=(.14, .32, .38), bed=(.08, .34, .42), shadow=(.40, .50, .62))
FORGE = dict(CAVE, base=(.20, .14, .15), dark=(.13, .09, .11), light=(.28, .20, .19), warm=(.32, .19, .15), cliff=(.18, .12, .13), edge=(.22, .15, .15), path=(.42, .32, .29),
             path_light=(.50, .39, .34), pebble=(.34, .26, .25), shore=(.44, .20, .12), wet=(.52, .20, .09), bed=(.80, .30, .08), shadow=(.50, .42, .52))
SKY = dict(VOID, base=(.60, .73, .84), dark=(.52, .66, .80), light=(.72, .82, .90), warm=(.66, .77, .86), cliff=(.60, .73, .84), edge=(.60, .73, .84), path=(.60, .73, .84), path_light=(.60, .73, .84),
           pebble=(.60, .73, .84), shore=(.60, .73, .84), wet=(.5, .66, .8), bed=(.4, .6, .76), shadow=(.62, .70, .84), stroke=.05)
NIGHT = dict(VOID, base=(.05, .06, .13), dark=(.04, .04, .10), light=(.07, .08, .17), warm=(.07, .06, .14), cliff=(.05, .06, .13), edge=(.05, .06, .13), path=(.05, .06, .13),
             path_light=(.05, .06, .13), pebble=(.05, .06, .13), shadow=(.44, .46, .66))


def gate(w, gid, x, z, width, **o):
    w.gates.append({"id": gid, "x": x, "z": z, "w": width, "d": .9, **o})


def shell(w, areas, doors, color, trim, low=.7, high=2.4):
    """Paredes na borda de cada sala, abertas onde há passagem. Ao sul são baixas: a câmera olha de lá."""
    def edge(ax, az, bx, bz, h):
        # corta o trecho nas passagens
        horizontal = az == bz
        a, b = (ax, bx) if horizontal else (az, bz)
        a, b = min(a, b), max(a, b)
        cuts = sorted((d[0], d[1]) if horizontal else (d[2], d[3]) for d in doors
                      if (d[2] - .05 <= az <= d[3] + .05 and d[0] >= a - .05 and d[1] <= b + .05 if horizontal else d[0] - .05 <= ax <= d[1] + .05 and d[2] >= a - .05 and d[3] <= b + .05))
        at = a
        for c0, c1 in cuts + [(b, b)]:
            if c0 - at > .6:
                p, q = ((at, az), (c0, az)) if horizontal else ((ax, at), (ax, c0))
                block_line(w, *p, *q, h, color, top=trim, sink=.2)
            at = c1
    for x0, x1, z0, z1 in areas:
        edge(x0, z1, x1, z1, low)
        edge(x0, z0, x1, z0, high)
        edge(x0, z0, x0, z1, (low + high) / 2)
        edge(x1, z0, x1, z1, (low + high) / 2)
    for x0, x1, z0, z1 in doors:
        # guarda-corpo das passagens
        upright = any(abs(h[2] - z1) < .1 or abs(h[3] - z0) < .1 for h in areas if h[0] <= x0 and h[1] >= x1)
        if upright:
            for x in (x0, x1):
                block_line(w, x, z0, x, z1, .6, color, .7, trim)
        else:
            for z in (z0, z1):
                block_line(w, x0, z, x1, z, .6 if z == z1 else .9, color, .7, trim)


def stage_block(w, x, z, side, color):
    w.pedestal = side
    w.k.box(x, w.t.height(x, z) - .1, z, side, .5, side, color, bevel=.14)


def tide(w):
    """Cripta das Marés: salão central e três câmaras cujas passagens a maré alterna."""
    w.objective, w.exit, w.indoor = (-3, -29.5), (4.4, -27.5), True
    halls = [(-10, 4, -8, 33), (-31, -14, 0, 16), (8, 20, 0, 16), (-31, -14, -21, -4), (-14, 8, -33.5, -12)]
    doors = [(-14, -10, 6, 10), (4, 8, 6, 10), (-24.5, -20.5, -4, 0), (-5, -1, -12, -8)]
    t, k = w.begin(ground=DEEP_SEA, relief=0, rim=0, inner=0,
                   paths=[([(-3, 33), (-3, 26), (-3, 8), (-3, -10), (-3, -29)], 3), ([(-27, 8), (-12, 8), (-3, 8)], 2.4), ([(-3, 8), (6, 8), (15, 8)], 2.4), ([(-22.5, 6), (-22.5, -2), (-22.5, -14)], 2.4)],
                   lakes=[w.lake(-18, 13.2, 1.9, 1.1, w.seed), w.lake(12, 3, 1.9, 1.2, w.seed + 1), w.lake(-29, -13, 1.1, 1.3, w.seed + 2), w.lake(-11.2, -17, 1.8, 2.8, w.seed + 3), w.lake(5.2, -17, 1.8, 2.8, w.seed + 4)],
                   pads=[])
    stone, joint, trim = (.34, .45, .47), (.16, .27, .30), (.60, .56, .40)
    rooms(w, halls + doors, stone, joint, trim)

    def tidemark(x, z, blend, mid, fine):
        # faixa úmida nas passagens que alagam
        for x0, x1, z0, z1 in doors[:3]:
            e = np.minimum(np.minimum(x - x0 + .4, x1 + .4 - x), np.minimum(z - z0 + .4, z1 + .4 - z))
            blend((.16, .42, .50), smooth(0, .8, e + (mid - .5) * .8) * .62)
            blend((.62, .82, .82), smooth(.12, .0, np.abs(e - .25 + (fine - .5) * .3)) * .5)
    w.decals.append(tidemark)
    shell(w, halls, doors, (.27, .37, .41), (.40, .52, .52))
    coral = [(.88, .46, .44), (.92, .70, .46), (.50, .74, .72)]
    for i, (x, z) in enumerate(((-9, 22), (3, 22), (-9, 14), (3, 14), (-9, -2), (3, -2))):
        k.pillar(x, z, 2.5, .5, (.50, .58, .58), (.24, .50, .46), i == 3)
        w.hit(x, z, .75, "ruin")
    r = k.rng
    for x0, x1, z0, z1 in halls:
        for i in range(int((x1 - x0) * (z1 - z0) / 26)):
            side = r.random() < .5
            x = r.choice((x0 + 1.1, x1 - 1.1)) if side else r.uniform(x0 + 1, x1 - 1)
            z = r.uniform(z0 + 1, z1 - 1) if side else z0 + 1.2
            if not w.free(x, z, .8, .3):
                continue
            c = coral[i % 3]
            for q in range(3):
                a = r.uniform(0, 6.2)
                k.tube([(x, t.height(x, z), z), (x + math.cos(a) * .2, .4, z + math.sin(a) * .16), (x + math.cos(a) * .42, .8 + .2 * q, z + math.sin(a) * .3)], [.1, .08, .05], c, 5, mix(c, (1, 1, 1), .4))
            k.blob(x + .4, .05, z + .2, .26, .12, .2, (.86, .80, .70), 0, .1)
            k.shade(x, z, .5, .3)
    # sarcófagos de pedra nas câmaras laterais
    for x, z in ((-25, 10.4), (-25, 5), (17, 12.6), (-18, -15.5), (-18, -9.5)):
        k.box(x, -.05, z, 1.3, .6, 2.3, (.44, .53, .54), bevel=.1)
        k.box(x, .5, z, 1.45, .22, 2.45, (.54, .62, .60), bevel=.12, yaw=r.uniform(-.05, .05))
        w.hit(x, z - .7, .8, "low")
        w.hit(x, z + .7, .8, "low")
        k.shade(x, z, 1.2, .3)
    # altar da maré alta
    stage_block(w, -3, -29.5, 1.6, (.50, .60, .60))
    for i in range(7):
        a = math.pi + (i + .5) * math.pi / 7
        x, z = -3 + math.cos(a) * 6.2, -30.2 + math.sin(a) * 1.9
        h = 1.8 + 1.4 * math.sin((i + .5) / 7 * math.pi)
        k.tube([(x, -.1, z), (x + math.cos(a) * .2, h * .6, z), (x - math.cos(a) * .5, h, z + .3)], [.42, .32, .06], (.86, .82, .72), 7, (.98, .95, .86))
        w.hit(x, z, .55, "ruin")
        k.shade(x, z, .6, h * .4)
    for x in (-9.6, 3.6):
        k.pillar(x, -21.5, 2.8, .55, (.52, .60, .60), (.24, .50, .46))
        w.hit(x, -21.5, .8, "ruin")
    w.mark(-3, 8, "tide_hall")
    w.mark(-3, -29.5, "tide_altar")
    device(w, "sign", 1, -28.4, 3)
    device(w, "sign", 2, 17.4, 8)
    device(w, "sign", 3, -22.5, -18)
    device(w, "lever", 1, -3, 3.4)
    device(w, "lever", 2, -28.4, 13.4)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": -28.6, "z": -18.4}, {"id": "ore-1", "kind": "ore", "x": 17.6, "z": 2.4}, {"id": "herb-1", "kind": "herb", "x": 2.4, "z": 18}, {"id": "ore-2", "kind": "ore", "x": -16, "z": -18.6}]
    gate(w, "gate-w", -12, 8, 3.4, axis="z", tide=1)
    gate(w, "gate-e", 6, 8, 3.4, axis="z", tide=0)
    gate(w, "gate-n", -22.5, -2, 3.4, tide=0)
    gate(w, "gate-1", -3, -10, 3.4)
    w.anchors.update({"west": {"x": -21, "z": 6}, "east": {"x": 14, "z": 9.5}, "inner": {"x": -22, "z": -12}, "altar": {"x": -3, "z": -22}})
    w.plinths((.48, .58, .58))


def cavern(w, inside, tones, glow, every=13):
    """Paredão de rocha na borda interna de uma caverna definida por distância com sinal."""
    r, k, t, n = w.k.rng, w.k, w.t, 0
    for gx in np.arange(-38.5, 21, .95):
        for gz in np.arange(-38.5, 39, .95):
            d = float(inside(gx, gz))
            if not -1.35 < d <= -.25:
                continue
            south = float(inside(gx, gz - 1.6)) > d
            s = r.uniform(.8, 1.15) if south else r.uniform(1.25, 1.9)
            x, z = gx + r.uniform(-.2, .2), gz + r.uniform(-.2, .2)
            k.rock(x, z, s, mix(*tones, r.random()), None, 1.0 if south else 1.35)
            w.hit(gx, gz, .72, "wall")
            n += 1
            if n % every == 0 and not south:
                k.blob(x, t.height(x, z) + .9, z + .7, .3, .5, .2, glow, 0, .2, light=.5)


def ember(w):
    """Caverna da Brasa: galeria das válvulas, bifurcação curta ou longa e a fornalha."""
    w.objective, w.exit, w.indoor = (-3, -30), (3.6, -28), True
    seed = w.seed
    loop = np.array([(-3, -6), (-12, -5.5), (-20.5, -8.5), (-20.5, -14), (-12, -17), (-3, -17)], float)
    spur = np.array([(-3, -11), (9.5, -11)], float)

    def inside(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        wob = (noise(seed + 71, x, z, 6) - .5) * 1.8
        gallery = (1 - np.hypot((x + 3) / 18.5, (z - 8.5) / 9.2)) * 9.2 + wob
        hall = np.minimum(3.6 - np.abs(x + 3), np.minimum(z - 14, 34.5 - z))
        porch = 5.6 - np.hypot(x + 3, z - 28)
        spine = np.minimum(2.7 - np.abs(x + 3), np.minimum(z + 21, 1 - z))
        west = 2.8 - dist_poly(x, z, loop) + wob * .3
        east = np.maximum(2.5 - dist_poly(x, z, spur), 3.4 - np.hypot(x - 9.5, z + 11)) + wob * .3
        heart = (1 - np.hypot((x + 3) / 11.5, (z + 27) / 7.6)) * 7.6 + wob * .3
        return np.maximum.reduce([gallery, hall, porch, spine, west, east, heart])
    t, k = w.begin(ground=FORGE, relief=.25, rim=0,
                   paths=[([(-3, 33), (-3, 26), (-3, 16), (-3, 6), (-3, -4), (-3, -18), (-3, -29)], 2.6), ([(-3, 9), (-10, 8), (-17, 8)], 2.4), ([(-3, 9), (5, 8), (11.5, 8)], 2.4), (loop, 2.2), (spur, 2.0)],
                   lakes=[w.lake(-9.4, 12.6, 3.2, 1.7, seed), w.lake(3.6, 12.6, 3.2, 1.7, seed + 1), w.lake(-9.8, 3.4, 2.7, 1.5, seed + 2), w.lake(4, 3.4, 2.7, 1.5, seed + 3), w.lake(-12.4, -11, 3.4, 2.0, seed + 4)],
                   pads=[(-3, 30, 3.4, 0), (-3, 26, 3.4, 0), (-3, -27, 9, .05), (3.6, -28, 3.2, .05)])

    vents = [(-7.2, 8, "valve-1", 0), (-11.2, 8, "valve-1", 90), (-14.4, 8.2, "valve-1", 180), (1.4, 8, "valve-2", 45), (5.2, 8, "valve-2", 135), (8.6, 8.2, "valve-2", 225),
             (-3, -7.6, None, 0), (-3, -11, None, 90), (-3, -14.6, None, 180), (3.2, -11, None, 135), (-8.4, -25, None, 0), (2.4, -23.4, None, 130), (-3, -21.8, None, 210)]
    w.vents += [{"x": x, "z": z, "r": 1.7, "period": 270, "phase": p, **({"valve": v} if v else {})} for x, z, v, p in vents]

    def dark(x, z, blend, mid, fine):
        d = inside(x, z)
        near = smooth(3.0, .2, np.abs(w.t.water_dist(x, z))) * (d > 0)
        blend((.92, .42, .14), near * .34)
        for vx, vz, _, _ in vents:
            q = np.hypot(x - vx, z - vz) + (fine - .5) * .35
            blend((.12, .08, .09), smooth(1.25, 1.0, q) * .85)
            crack = np.abs(np.sin(np.arctan2(z - vz, x - vx) * 2.5 + (mid - .5) * 3)) * q
            blend((1, .52, .16), smooth(.26, .05, crack) * smooth(1.15, .8, q))
            blend((.44, .34, .31), smooth(.10, .02, np.abs(q - 1.22)) * .8)
        blend((.05, .03, .05), smooth(.2, -1.6, d))
    w.decals.append(dark)
    cavern(w, inside, ((.22, .15, .17), (.36, .25, .24)), (1, .52, .18), 9)
    r = k.rng
    for i in range(300):
        x, z = r.uniform(-24, 16), r.uniform(-33, 33)
        d = float(inside(x, z))
        if d < .6 or d > 2.2 or not w.free(x, z, .7, .6):
            continue
        k.rock(x, z, r.uniform(.25, .55), (.32, .24, .25))
    # colunas de basalto e a boca da fornalha
    for i in range(11):
        a = math.pi + (i + .5) * math.pi / 11
        x, z = -3 + math.cos(a) * 7.4, -30.8 + math.sin(a) * 2.2
        h = 1.6 + 2.0 * math.sin((i + .5) / 11 * math.pi)
        k.column(x, t.height(x, z) - .2, z, .62, .56, h, (.30, .23, .26), 6)
        k.column(x, t.height(x, z) + h - .22, z, .5, .5, .08, (.98, .48, .16) if i % 2 else (.40, .31, .32), 6)
        w.hit(x, z, .66, "ruin")
        k.shade(x, z, .7, h * .3)
    for x, z in ((-5.6, -1.6), (-.4, -1.6), (-5.6, -19), (-.4, -19)):
        k.column(x, -.1, z, .62, .5, 2.4, (.34, .26, .28), 6)
        w.hit(x, z, .75, "ruin")
    stage_block(w, -3, -30, 1.6, (.36, .28, .30))
    w.mark(-3, 8.5, "ember_gallery")
    w.mark(-3, -27, "ember_furnace")
    device(w, "valve", 1, -18, 8)
    device(w, "valve", 2, 12, 8)
    device(w, "sign", 1, -21.6, -11)
    device(w, "sign", 2, -4.6, -12.8)
    device(w, "sign", 3, 11, -11)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": 10.4, "z": -13}, {"id": "ore-1", "kind": "ore", "x": -17.6, "z": 11.4}, {"id": "ore-2", "kind": "ore", "x": 11, "z": 11.2},
               {"id": "ore-3", "kind": "ore", "x": -18.4, "z": -7}, {"id": "ore-4", "kind": "ore", "x": -16.4, "z": -15.6}, {"id": "ore-5", "kind": "ore", "x": -11, "z": -28.6}]
    gate(w, "gate-1", -3, -1.6, 3.8)
    gate(w, "gate-2", -3, -19, 3.8)
    w.anchors.update({"west": {"x": -13, "z": 10}, "east": {"x": 7.4, "z": 10}, "long-a": {"x": -13, "z": -6}, "long-b": {"x": -18, "z": -13}, "heart": {"x": -3, "z": -25.4}})
    w.plinths((.40, .32, .34))


def wind(w):
    """Santuário dos Ventos: pátios suspensos, passarelas varridas por rajadas e discos de direção."""
    w.objective, w.exit = (-3, -30), (4.6, -28)
    courts = [(-11, 5, 20, 34), (-12, 6, -4, 10), (-34, -20, -5, 11), (11, 20, -5, 11), (-14, 8, -34, -12)]
    walks = [(-5, -1, 10, 20), (-20, -12, 1, 5), (6, 11, 1, 5), (-5, -1, -12, -4)]
    t, k = w.begin(ground=SKY, relief=0, rim=0, inner=0, pads=[],
                   paths=[([(-3, 33), (-3, 26), (-3, 12), (-3, 3), (-3, -8), (-3, -29)], 3), ([(-27, 3), (-16, 3), (-3, 3)], 2.4), ([(-3, 3), (8, 3), (15, 3)], 2.4)])
    pale, joint, trim = (.80, .78, .72), (.56, .56, .56), (.40, .60, .66)

    def cloud(x, z, blend, mid, fine):
        blend((.90, .94, .97), smooth(.48, .75, mid) * .8)
        # sombra dos pátios sobre as nuvens
        for x0, x1, z0, z1 in courts + walks:
            e = np.minimum(np.minimum(x - x0 + 1.4, x1 + .6 - x), np.minimum(z - z0, z1 + 2.2 - z))
            blend((.42, .55, .70), smooth(-.6, .8, e) * .55)
    rooms(w, courts + walks, pale, joint, trim)
    w.decals.insert(0, cloud)
    for x0, x1, z0, z1 in courts + walks:  # espessura da pedra vista do sul
        n = max(1, int((x1 - x0) / 2))
        for i in range(n):
            k.box(x0 + (i + .5) * (x1 - x0) / n, -1.5, z1 + .35, (x1 - x0) / n, 1.5, .8, mix((.62, .60, .56), (.52, .52, .52), k.rng.random()), bevel=.1)
    shell(w, courts, walks, (.72, .70, .64), (.86, .84, .78), .55, 1.1)
    strong = 3.5
    w.winds += [{"x": -3, "z": 15, "w": 4, "d": 9, "dx": strong, "dz": 0, "period": 300, "phase": 0}, {"x": -16, "z": 3, "w": 7.4, "d": 4, "dx": 0, "dz": -strong, "period": 300, "phase": 100},
                {"x": 8.5, "z": 3, "w": 4.6, "d": 4, "dx": 0, "dz": strong, "period": 300, "phase": 200}, {"x": -3, "z": -7, "w": 4, "d": 5, "dx": -strong, "dz": 0, "period": 300, "phase": 150},
                {"x": -3, "z": -23, "w": 20, "d": 5, "dx": 2.6, "dz": 0, "period": 420, "phase": 0}]

    def flutter(x, z, color, h=3.0):
        y = t.height(x, z)
        k.box(x, y, z, .16, h, .16, (.44, .36, .30), bevel=.03)
        for i in range(4):
            k.box(x + .3 + i * .42, y + h - .55 - .06 * i, z + .04 * i, .44, .62 - .1 * i, .05, mix(color, (1, 1, 1), .1 * (i % 2)), yaw=.12 * i, bevel=.02)
        w.hit(x, z, .3, "low")
        k.shade(x, z, .3, h * .3)
    for i, (x, z) in enumerate(((-9.8, 32), (3.8, 32), (-9.8, 21.4), (3.8, 21.4), (-10.8, -2.8), (4.8, -2.8), (-32.6, -3.6), (18.6, -3.6), (-12.6, -32), (6.6, -32))):
        flutter(x, z, [(.86, .40, .32), (.30, .56, .62), (.94, .76, .38)][i % 3])
    for x, z, broken in ((-9, -18, False), (3, -18, False), (-9, -26.5, True), (3, -25.5, False), (-24, 8.2, True), (-24, -2.4, False), (13, 9.2, False)):
        k.pillar(x, z, 2.6, .55, (.82, .80, .74), (.46, .60, .40), broken)
        w.hit(x, z, .85, "ruin")
    k.arch(-3, -12, 2.7, 4.8, 1.3, .8, (.84, .82, .76), (.46, .60, .40))
    for x in (-5.4, -.6):
        k.pillar(x, -12, 2.4, .46, (.82, .80, .74))
        w.hit(x, -12, .7, "ruin")
    # sinos de vento no pátio final
    for x in (-7.6, 1.6):
        k.tube([(x - 1.1, 0, -32.4), (x - 1.1, 2.6, -32.4), (x + 1.1, 2.6, -32.4), (x + 1.1, 0, -32.4)], [.12, .1, .1, .12], (.40, .32, .28), 6)
        k.column(x, 1.45, -32.4, .46, .2, .8, GOLD, 10)
        w.hit(x, -32.4, 1.0, "ruin")
        k.shade(x, -32.4, .9, 1)
    stage_block(w, -3, -30, 1.6, (.84, .82, .76))
    w.mark(-3, 3, "wind_heart")
    w.mark(-3, -28, "wind_court")
    device(w, "dial", 1, -27, 3)
    device(w, "dial", 2, 15.6, 3)
    device(w, "dial", 3, -3, 6.6)
    device(w, "sign", 1, -9.4, 7.4)
    device(w, "sign", 2, -31, 8.6)
    device(w, "sign", 3, 17.4, 8.4)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": -31.4, "z": -2}, {"id": "herb-1", "kind": "herb", "x": 3.4, "z": 8}, {"id": "ore-1", "kind": "ore", "x": 13, "z": -2.6}, {"id": "berry-1", "kind": "berry", "x": -8.6, "z": 29}]
    gate(w, "gate-1", -3, -10.4, 3.4)
    w.anchors.update({"west": {"x": -26, "z": -.5}, "east": {"x": 15, "z": -.5}, "court": {"x": -3, "z": -22}})
    w.plinths((.76, .74, .68))


def horizon(w):
    """Câmara do Horizonte: quatro salões que descem até o trono, sob um mapa de um céu extinto."""
    w.objective, w.exit, w.indoor = (-3, -31), (6, -29), True
    x0, x1 = -17.0, 11.0
    cuts = (18, 3.5, -11)
    halls = [(x0, x1, 18, 33.5), (x0, x1, 3.5, 18), (x0, x1, -11, 3.5), (x0, x1, -34.5, -11)]
    t, k = w.begin(ground=NIGHT, relief=0, rim=0, inner=0, pads=[],
                   paths=[([(-3, 33), (-3, 20), (-3, 5), (-3, -10), (-3, -30)], 3), ([(-13, 11), (-3, 11), (7, 11)], 2), ([(-13, -4), (-3, -4), (7, -4)], 2)])
    stone, joint, trim = (.24, .27, .42), (.12, .14, .25), (.78, .66, .38)
    rooms(w, halls, stone, joint, trim)

    def sky(x, z, blend, mid, fine):
        for cx, cz, radii in ((-3, 11, (2.2, 4.0, 5.8)), (-3, -22.5, (3.2, 5.6, 8.0))):
            d, a = np.hypot(x - cx, z - cz), np.arctan2(z - cz, x - cx)
            for i, rr in enumerate(radii):
                blend(trim, smooth(.10, .03, np.abs(d - rr)) * .9)
                for q in range(5 + i * 2):
                    p = q * math.tau / (5 + i * 2) + i
                    s = np.hypot(x - cx - math.cos(p) * rr, z - cz - math.sin(p) * rr)
                    blend((.96, .92, .74), smooth(.24, .12, s))
            blend(trim, smooth(.05, .015, np.abs((a * 8 / math.tau) % 1 - .5) * d * .8) * (d < radii[-1]) * (d > radii[0]) * .35)
    w.decals.append(sky)
    wall, top = (.21, .23, .37), (.40, .40, .54)
    block_line(w, x0, 33.5, x1, 33.5, .7, wall, top=top)
    for x in (x0, x1):
        block_line(w, x, 33.5, x, -34.5, 2.0, wall, top=top)
    for z in cuts:
        split_wall(w, x0, x1, z, (-5.2, -.8), 2.4, wall, top=top)
        for x in (-5.4, -.6):
            k.pillar(x, z, 2.9, .5, (.50, .50, .64))
            w.hit(x, z, .7, "ruin")
        k.arch(-3, z, 3.1, 4.8, 1.2, .9, (.54, .54, .68))
    block_line(w, x0, -34.5, x1, -34.5, 3.6, wall, top=top)
    blue, gold, rose = (.36, .56, .96), (.96, .80, .44), (.80, .52, .86)
    for z, cs in ((18, (blue, gold, blue)), (3.5, (rose, blue, rose)), (-11, (gold, rose, gold))):
        for x in (-11.4, 5.4):
            stained_glass(w, x, z + .5, .3, cs)
            window_light(w, x, z + .5, cs)

    def orrery(x, z, s):
        """Esfera armilar: anéis inclinados em torno de um astro."""
        k.column(x, 0, z, .5 * s, .3 * s, .5 * s, (.42, .42, .54), 8)
        y = 1.35 * s
        for tilt, rad in ((0, 1.0), (.8, .82), (-.7, .64)):
            pts = [(x + math.cos(a) * rad * s, y + math.sin(a) * rad * s * math.sin(tilt + .5), z + math.sin(a) * rad * s * math.cos(tilt + .5)) for a in (i * math.tau / 18 for i in range(19))]
            k.tube(pts, [.05 * s] * 19, GOLD, 5, cap=False)
        k.blob(x, y, z, .24 * s, .24 * s, .24 * s, (1, .88, .56), 1, 0, light=.5)
        k.shade(x, z, .8 * s, .5)
        w.hit(x, z, .62 * s, "ruin")
    for x, z, s in ((-13.4, 29.6, 1.1), (7.4, 29.6, 1.1), (-14, -15, 1.3), (8, -15, 1.3)):
        orrery(x, z, s)
    for x in (-10.4, 4.4):
        for z in (22.6, 14.6, 7, -8):
            k.pillar(x, z, 2.7, .5, (.46, .47, .62), None, z == 7 and x < 0)
            w.hit(x, z, .75, "ruin")
    for x, z in ((-15.6, 6), (9.6, 6), (-15.6, -8.6), (9.6, -8.6), (-15.6, -32.6), (9.6, -32.6), (-15.6, 20.4), (9.6, 20.4)):
        candelabrum(w, x, z)
    for x in (-10.6, 4.6):
        for z in (-19, -27):
            k.pillar(x, z, 3.0, .6, (.50, .50, .66))
            w.hit(x, z, .85, "ruin")
    # disco do horizonte atrás do trono
    k.tube([(-3 + math.cos(a) * 3.2, 2.6 + math.sin(a) * 2.6, -33.4) for a in (i * math.tau / 28 for i in range(29))], [.16] * 29, GOLD, 6, cap=False)
    k.blob(-3, 2.6, -33.5, 1.3, 1.3, .16, (.98, .86, .56), 2, 0, light=.5)
    stage_block(w, -3, -31, 1.7, (.46, .46, .62))
    for i, m in enumerate(("horizon_charts", "horizon_rings", "horizon_stars", "horizon_throne")):
        w.mark(-3, (26, 11, -4, -28)[i], m)
    device(w, "sign", 1, -14.4, 25)
    device(w, "sign", 2, 8.4, 25)
    device(w, "sign", 3, -7.4, 20.4)
    device(w, "dial", 1, -13.4, 11)
    device(w, "dial", 2, -3, 12.6)
    device(w, "dial", 3, 7.4, 11)
    device(w, "crystal", 1, -13.6, -4)
    device(w, "crystal", 2, -3, -7.6)
    device(w, "crystal", 3, 7.6, -4)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": 8.6, "z": -20}, {"id": "ore-1", "kind": "ore", "x": -14.6, "z": 15.4}, {"id": "ore-2", "kind": "ore", "x": 8.4, "z": 1}, {"id": "herb-1", "kind": "herb", "x": -14.6, "z": -20}]
    for i, z in enumerate(cuts):
        gate(w, f"gate-{i + 1}", -3, z, 3.6)
    w.hazards += [{"x": -11, "z": -4, "r": 6.5}, {"x": 5, "z": -4, "r": 6.5}]
    w.anchors.update({"hall-a": {"x": -12, "z": 22}, "hall-b": {"x": 6, "z": 22}, "ring-a": {"x": -8, "z": 8}, "ring-b": {"x": 3, "z": 8.4}, "star-a": {"x": -3, "z": -.5}, "throne": {"x": -3, "z": -22.5}})
    w.plinths((.42, .43, .58))
