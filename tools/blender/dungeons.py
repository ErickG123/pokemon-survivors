"""Incursões: jardim, torre e gruta. Cada uma traz pontos, portões e postos próprios, declarados aqui e publicados no manifesto."""
import math

import numpy as np

from terrain import noise, smooth

DUSK = dict(base=(.30, .42, .38), dark=(.21, .31, .32), light=(.40, .52, .44), warm=(.44, .46, .40), cliff=(.38, .40, .44), edge=(.32, .34, .32),
            path=(.56, .54, .52), path_light=(.66, .64, .62), pebble=(.46, .46, .48), shore=(.40, .44, .42), wet=(.30, .36, .38), bed=(.16, .24, .32), shadow=(.42, .46, .66))
VOID = dict(base=(.10, .09, .14), dark=(.07, .06, .10), light=(.13, .12, .18), warm=(.12, .10, .15), cliff=(.10, .09, .14), edge=(.10, .09, .14),
            path=(.10, .09, .14), path_light=(.10, .09, .14), pebble=(.10, .09, .14), shore=(.10, .09, .14), wet=(.08, .08, .12), bed=(.06, .06, .10), shadow=(.50, .48, .62), stroke=.03)
CAVE = dict(base=(.17, .19, .26), dark=(.11, .13, .19), light=(.24, .27, .35), warm=(.25, .23, .30), cliff=(.16, .17, .24), edge=(.20, .21, .28),
            path=(.40, .39, .43), path_light=(.48, .47, .50), pebble=(.32, .33, .40), shore=(.30, .40, .46), wet=(.20, .34, .42), bed=(.10, .34, .44), shadow=(.45, .48, .66), stroke=.05)
SLATE, PALE, IRON, GOLD = (.42, .43, .50), (.66, .66, .70), (.22, .24, .28), (.90, .72, .34)
MOSS = (.34, .50, .34)


def block_line(w, x0, z0, x1, z1, h, color, thick=.9, top=None, sink=.2):
    """Parede reta de blocos, com colisão contínua."""
    k, n = w.k, max(1, int(math.hypot(x1 - x0, z1 - z0) / 1.05))
    yaw = math.atan2(-(z1 - z0), x1 - x0)
    for i in range(n):
        t = (i + .5) / n
        x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
        y = w.t.height(x, z) - sink
        hh = h + sink + k.rng.uniform(-.04, .04)
        k.box(x, y, z, math.hypot(x1 - x0, z1 - z0) / n + .02, hh, thick, color, yaw=yaw, bevel=.07, top=top)
        k.shade(x, z, thick * .7, h * .5)
    m = max(1, math.ceil(math.hypot(x1 - x0, z1 - z0) / .7))
    for i in range(m + 1):
        w.hit(x0 + (x1 - x0) * i / m, z0 + (z1 - z0) * i / m, .6, "wall")


def split_wall(w, x0, x1, z, gap, h, color, **o):
    block_line(w, x0, z, gap[0], z, h, color, **o)
    block_line(w, gap[1], z, x1, z, h, color, **o)


def device(w, kind, n, x, z):
    w.pois.append({"id": f"{kind}-{n}", "kind": kind, "x": x, "z": z})


def grave(w, x, z, s, tone):
    k, y = w.k, w.t.height(x, z)
    k.box(x, y - .1, z, .95 * s, .22, .6 * s, mix(tone, (0, 0, 0), .15), bevel=.06)
    k.box(x, y + .1, z - .05, .72 * s, .75 * s, .24, tone, yaw=k.rng.uniform(-.06, .06), tilt=k.rng.uniform(-.05, .05), bevel=.16)
    k.blob(x + .2 * s, y + .14, z + .26, .22, .1, .14, MOSS, 0, .2)
    k.shade(x, z, .5 * s, .4)
    w.hit(x, z, .5 * s, "low")


def mix(a, b, t):
    return tuple(p + (q - p) * t for p, q in zip(a, b))


def memorial(w):
    """Jardim de pedra: praça das inscrições, corredor das lanternas e o pátio fechado do mausoléu."""
    w.objective = (-3, -26)
    t, k = w.begin(
        ground=DUSK, relief=.8, rim=2.6,
        paths=[([(-3, 33), (-3, 26), (-3, 17), (-3, 8), (-3, -2), (-3, -13), (-3, -25)], 3.4),
               ([(-3, 13), (-11, 14), (-18, 9), (-19, 1), (-13, -5), (-3, -7)], 2.3),
               ([(-3, 13), (5, 12), (12, 7), (12, -1), (6, -6), (-3, -7)], 2.3)],
        lakes=[w.lake(-32, -8, 6.5, 11, w.seed)],
        pads=[(-3, 30, 3.6, 0), (-3, 26, 3.2, 0), (-3, 18, 3.4, 0), (-3, 4, 4.6, .05), (-3, -24, 10.5, .15), (-19, 5, 3.2, .1), (12, 3, 3.2, .1)])
    w.tiles(-3, 4, 9.6, 8.4, (.50, .51, .55), (.30, .36, .32), 1.2, True)
    w.tiles(-3, -24, 17, 15, (.47, .48, .53), (.28, .33, .32), 1.25)
    # pátio do mausoléu: muro baixo ao sul para não esconder a sala
    split_wall(w, -13, 7, -14.5, (-5.2, -.8), 1.25, SLATE)
    block_line(w, -13, -14.5, -13, -33, 1.25, SLATE)
    block_line(w, 7, -14.5, 7, -33, 1.25, SLATE)
    block_line(w, -13, -33, 7, -33, 2.4, SLATE)
    for x in (-5.4, -.6):
        k.pillar(x, -14.5, 2.7, .48, PALE, MOSS)
        w.hit(x, -14.5, .7, "ruin")
    k.arch(-3, -14.5, t.height(-3, -14.5) + 3.0, 4.8, 1.3, .8, PALE, MOSS)
    # mausoléu
    x, z, y = -3, -30, t.height(-3, -30)
    k.box(x, y - .2, z, 7.4, .5, 4.4, (.52, .53, .58), bevel=.1)
    k.box(x, y + .25, z - .5, 5.4, 2.6, 2.8, (.58, .58, .63), bevel=.08)
    for i in range(4):
        k.pillar(x - 2.7 + i * 1.8, z + 1.5, 2.55, .24, PALE, None, y=y + .25)
    k.gable(x, y + 2.95, z + .15, 7.0, 4.6, 1.5, (.30, .32, .42))
    k.box(x, y + .3, z + .95, 1.3, 1.9, .14, (.20, .18, .26))
    w.hit_rect(x, z, 7.4, 4.2)
    w.mark(x, z, "mausoleum")
    w.pedestal = 1.5
    k.box(-3, t.height(-3, -26) - .1, -26, 1.5, .5, 1.5, (.54, .54, .60), bevel=.12)
    # fileiras de lápides fora das trilhas, sempre viradas para quem chega
    for gx in list(range(-31, -20, 3)) + [-15, -12, -9, 3, 6, 9]:
        for gz in (20, 16.6, -9.4, -1.4 if gx < -8 else 3.2, 2.0 if gx < -8 else -1.0):
            if w.free(gx, gz, 1.4) and all(math.hypot(gx - a, gz - b) > 3.6 for a, b in ((-19, 5), (12, 3), (-13, -5), (-3, 4))):
                grave(w, gx + k.rng.uniform(-.3, .3), gz + k.rng.uniform(-.3, .3), k.rng.uniform(.85, 1.2), mix(SLATE, PALE, k.rng.uniform(.2, .8)))
    # árvore antiga no centro da praça oeste
    k.broadleaf(-24, 11.5, 2.0, (.30, .25, .26), [(.26, .40, .38), (.34, .48, .44), (.46, .56, .52)], 7)
    w.hit(-24, 11.5, 1.1, "tree")
    w.mark(-24, 11.5, "elder_tree")
    device(w, "sign", 1, -19.5, 3.4)
    device(w, "sign", 2, 12.6, 1.6)
    device(w, "sign", 3, -3, 6.4)
    device(w, "lantern", 1, -8.2, -10.4)
    device(w, "lantern", 2, -3, -9.6)
    device(w, "lantern", 3, 2.2, -10.4)
    w.gates.append({"id": "gate-1", "x": -3, "z": -14.5, "w": 3.6, "d": .9})
    w.anchors.update({"tomb": {"x": -3, "z": -22}})
    w.plinths((.50, .51, .56), MOSS)
    cool = [[(.24, .38, .36), (.30, .46, .42), (.40, .54, .48)], [(.34, .34, .46), (.42, .42, .54), (.52, .52, .64)]]
    w.vegetate(["broad", "conifer"], cool, [[(.12, .26, .28), (.16, .32, .33)]], 110, [(.78, .74, .96), (.92, .94, .98), (.60, .78, .90)], (.30, .26, .28), (.85, 1.3), (.60, .74, .66), (.62, .58, .92))


def rooms(w, areas, tone, joint, border):
    """Piso só dentro das salas; fora, vazio escuro."""
    def fn(x, z, blend, mid, fine):
        for x0, x1, z0, z1 in areas:
            e = np.minimum(np.minimum(x - x0, x1 - x), np.minimum(z - z0, z1 - z))
            m = smooth(-.1, .05, e)
            size = 1.5
            row = np.floor(z / size)
            u, v = (x / size + (row % 2) * .5) % 1, (z / size) % 1
            cell = noise(w.seed + 101, np.floor(x / size + (row % 2) * .5) * 7.0, row * 5.0, 1.0)
            blend(tone, m)
            blend(mix(tone, (1, 1, 1), .14), m * smooth(.55, .9, cell) * .8)
            blend(mix(tone, (0, 0, 0), .18), m * smooth(.4, .1, cell) * .7)
            g = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * size
            blend(joint, m * smooth(.09, .03, g + (fine - .5) * .05) * .8)
            blend(border, m * smooth(.10, .02, np.abs(e - 1.0)) * .8)
    w.decals.insert(0, fn)


def window_light(w, x, z, colors):
    """Luz de vitral derramada no piso."""
    def fn(px, pz, blend, mid, fine):
        for i, c in enumerate(colors):
            cx = x + (i - (len(colors) - 1) / 2) * 1.05 + (pz - z) * .25
            m = smooth(.5, .3, np.abs(px - cx)) * smooth(0, .8, pz - z) * smooth(5.2, 2.4, pz - z)
            blend(c, m * (.34 + .16 * (mid - .5)))
    w.decals.append(fn)


def stained_glass(w, x, z, y, colors):
    k = w.k
    k.box(x, y, z, 3.7, 2.7, .16, (.20, .20, .26), bevel=.05)
    for i, c in enumerate(colors):
        cx = x + (i - (len(colors) - 1) / 2) * 1.05
        for q in range(3):
            k.box(cx, y + .2 + q * .76, z + .06, .86, .66, .12, mix(c, (1, 1, 1), .12 * q), bevel=.12)


def candelabrum(w, x, z, solid=True):
    k, y = w.k, w.t.height(x, z)
    k.column(x, y, z, .3, .12, .3, IRON, 8)
    k.tube([(x, y + .2, z), (x, y + 1.7, z)], [.06, .05], IRON, 6)
    for i in range(5):
        a = i * math.tau / 5
        px, pz = x + math.cos(a) * .42, z + math.sin(a) * .36
        k.tube([(x, y + 1.35, z), (px, y + 1.45, pz), (px, y + 1.65, pz)], [.04, .04, .05], IRON, 5)
        k.column(px, y + 1.65, pz, .06, .06, .22, (.92, .90, .82), 6)
        k.blob(px, y + 1.98, pz, .06, .13, .06, (.62, .72, 1), 0, .05, .4, light=.55)
    k.shade(x, z, .45, .2)
    if solid:
        w.hit(x, z, .4, "low")


ROOM = (-14.0, 8.0)


def veil(w):
    """Torre do Véu: vestíbulo, galeria das lanternas e a sala do candelabro, ligados por portões."""
    w.objective, w.exit, w.indoor = (-3, -28), (4.6, -26), True
    x0, x1 = ROOM
    t, k = w.begin(
        ground=VOID, relief=0, rim=0, inner=0,
        paths=[([(-3, 33), (-3, 26), (-3, 12), (-3, 0), (-3, -9), (-3, -20), (-3, -28)], 3.2), ([(-12, 22), (-3, 20), (6, 22)], 2.0), ([(-12, 2), (-3, 2), (6, 2)], 2.0)],
        pads=[(-3, 0, 60, 0)])
    stone, joint = (.40, .39, .47), (.20, .19, .26)
    rooms(w, [(x0, x1, 11.4, 33), (x0, x1, -8.6, 11.4), (x0, x1, -33, -8.6)], stone, joint, (.64, .52, .34))

    def carpet(x, z, blend, mid, fine):
        m = smooth(1.35, 1.25, np.abs(x + 3)) * smooth(-24.5, -24, z) * smooth(31, 30.6, z)
        blend((.34, .20, .40), m * .9)
        blend((.80, .64, .36), m * smooth(.08, .03, np.abs(np.abs(x + 3) - 1.1)) * .85)
    w.decals.insert(1, carpet)
    high, low = 3.6, .7
    wall, trim = (.36, .35, .44), (.50, .48, .56)
    block_line(w, x0, 33, x1, 33, low, wall, top=trim)
    for a, b in ((33, 11.4), (11.4, -8.6), (-8.6, -33)):
        block_line(w, x0, a, x0, b, 2.2, wall, top=trim)
        block_line(w, x1, a, x1, b, 2.2, wall, top=trim)
    for z in (11.4, -8.6):
        split_wall(w, x0, x1, z, (-5.2, -.8), 2.5, wall, top=trim)
        for x in (-5.4, -.6):
            k.pillar(x, z, 2.9, .5, PALE, None)
            w.hit(x, z, .7, "ruin")
        k.arch(-3, z, t.height(-3, z) + 3.1, 4.8, 1.2, .9, PALE)
    block_line(w, x0, -33, x1, -33, high, wall, top=trim)
    violet, teal, rose, amber = (.58, .42, .92), (.32, .70, .78), (.88, .46, .62), (.95, .74, .38)
    for z, sets in ((11.4, ((-9.7, (teal, violet, teal)), (3.7, (rose, amber, rose)))), (-8.6, ((-9.7, (amber, rose, amber)), (3.7, (violet, teal, violet)))), (-33, ((-10, (violet, rose, violet)), (-3, (amber, violet, amber)), (4, (teal, violet, teal))))):
        for x, cs in sets:
            stained_glass(w, x, z + .5, .35 if z > -30 else .7, cs)
            window_light(w, x, z + .5, cs)
    # vestíbulo: bancos e estantes
    for x, z in ((-10.5, 24), (4.5, 24), (-10.5, 20), (4.5, 20)):
        k.box(x, .0, z, 3.4, .42, .8, (.34, .24, .22), bevel=.06)
        k.box(x, .35, z + .32, 3.4, .55, .16, (.38, .27, .24), bevel=.05)
        for dx in (-1, 0, 1):
            w.hit(x + dx, z, .5, "low")
        k.shade(x, z, 1.4, .2)
    for x in (-12.9, 6.9):
        for z in (28, 16.2):
            candelabrum(w, x, z)
    # galeria: colunata dupla, com rota pelos lados
    for x in (-9.6, 3.6):
        for z in (7.4, 2.0, -3.4):
            k.pillar(x, z, 2.7, .52, PALE, None, z == 2.0 and x < 0)
            w.hit(x, z, .75, "ruin")
    for x in (-12.9, 6.9):
        candelabrum(w, x, 9.4)
        candelabrum(w, x, -6.6)
    # sala do candelabro
    w.pedestal = 1.7
    k.box(-3, -.1, -28, 1.7, .55, 1.7, (.52, .50, .60), bevel=.14)
    for r_, y in ((2.6, 3.9), (1.7, 4.6)):
        n = 16
        k.tube([(-3 + math.cos(i * math.tau / n) * r_, y, -30.6 + math.sin(i * math.tau / n) * r_ * .5) for i in range(n + 1)], [.07] * (n + 1), GOLD, 5, cap=False)
        for i in range(8):
            a = i * math.tau / 8
            k.blob(-3 + math.cos(a) * r_, y + .28, -30.6 + math.sin(a) * r_ * .5, .1, .2, .1, (.60, .70, 1), 0, .05, .3, light=.55)
    for x, z in ((-12.4, -12), (6.4, -12), (-12.4, -30.5), (-12.4, -21), (6.4, -20)):
        candelabrum(w, x, z)
    for x in (-10.4, 4.4):
        k.pillar(x, -16, 3.0, .55, PALE, None)
        w.hit(x, -16, .8, "ruin")
    w.mark(-3, 22, "veil_hall")
    w.mark(-3, 2, "veil_gallery")
    w.mark(-3, -28, "veil_throne")
    device(w, "sign", 1, -12.2, 18.4)
    device(w, "sign", 2, 6.2, 18.4)
    device(w, "sign", 3, -7.2, 13.6)
    device(w, "lantern", 1, -12, 2)
    device(w, "lantern", 2, -3, 4.6)
    device(w, "lantern", 3, 6, 2)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": 6.2, "z": -30.4}, {"id": "ore-1", "kind": "ore", "x": -12.2, "z": -4.4}, {"id": "herb-1", "kind": "herb", "x": 6.2, "z": 13.8}]
    w.gates += [{"id": "gate-1", "x": -3, "z": 11.4, "w": 3.6, "d": .9}, {"id": "gate-2", "x": -3, "z": -8.6, "w": 3.6, "d": .9}]
    w.anchors.update({"hall-a": {"x": -9, "z": 16.4}, "hall-b": {"x": 3, "z": 16.4}, "gallery-a": {"x": -7, "z": -1}, "gallery-b": {"x": 1, "z": -4}, "gallery-c": {"x": 5.6, "z": 6}, "throne": {"x": -3, "z": -21}})
    w.plinths((.48, .47, .56))


def echo(w):
    """Gruta dos Ecos: túneis em anel ao redor de um lago, com o coração da gruta atrás do portão."""
    w.objective, w.exit, w.indoor = (-3, -29), (3.4, -27.5), True
    cx, cz = -3, 3
    seed = w.seed

    def inside(x, z):
        """Distância com sinal até a parede: positiva dentro da gruta."""
        x, z = np.asarray(x, float), np.asarray(z, float)
        wob = (noise(seed + 71, x, z, 6) - .5) * 2.2
        ring = (1 - np.hypot((x - cx) / 18.5, (z - cz) / 14.5)) * 14.5 + wob
        hall = np.minimum(3.6 - np.abs(x + 3), np.minimum(z - 12, 34.5 - z))
        porch = 5.6 - np.hypot(x + 3, z - 28)
        neck = np.minimum(2.7 - np.abs(x + 3), np.minimum(z + 19, -8 - z))
        heart = (1 - np.hypot((x + 3) / 11.0, (z + 24.5) / 8.4)) * 8.4 + wob * .35
        return np.maximum.reduce([ring, hall, porch, neck, heart])
    t, k = w.begin(
        ground=CAVE, relief=.35, rim=0,
        paths=[([(-3, 33), (-3, 26), (-3, 17), (-10, 13), (-17, 6), (-16, -2), (-10, -8), (-3, -10), (-3, -18), (-3, -28)], 2.8),
               ([(-3, 17), (5, 13), (11, 6), (10, -2), (4, -8), (-3, -10)], 2.8)],
        lakes=[w.lake(cx, cz + .5, 8.4, 6.2, seed)],
        pads=[(-3, 30, 3.6, 0), (-3, 26, 3.4, 0), (-3, -26, 9, .1), (4, -26, 3.4, .1)])

    def dark(x, z, blend, mid, fine):
        d = inside(x, z)
        blend((.05, .05, .08), smooth(.2, -1.6, d))
        glow = smooth(3.4, .4, np.abs(w.t.water_dist(x, z))) * (d > 0)
        blend((.20, .52, .60), glow * .28)
    w.decals.append(dark)
    # paredes de rocha em toda a borda interna; ao sul são baixas para a câmera
    r = k.rng
    n = 0
    for gx in np.arange(-38.5, 21, .95):
        for gz in np.arange(-38.5, 39, .95):
            d = float(inside(gx, gz))
            if not -1.35 < d <= -.25:
                continue
            south = float(inside(gx, gz - 1.6)) > d
            s = r.uniform(.8, 1.15) if south else r.uniform(1.25, 1.9)
            x, z = gx + r.uniform(-.2, .2), gz + r.uniform(-.2, .2)
            k.rock(x, z, s, mix((.23, .25, .34), (.34, .33, .42), r.random()), None, 1.0 if south else 1.35)
            w.hit(gx, gz, .72, "wall")
            n += 1
            if n % 13 == 0 and not south:
                k.crystal(x, t.height(x, z) + .5, z + .6, r.uniform(.7, 1.2), [(.42, .84, .92), (.62, .56, .96), (.46, .92, .76)][n % 3])
    # cristais no chão e cogumelos de luz
    for i in range(400):
        x, z = r.uniform(-22, 17), r.uniform(-33, 33)
        d = float(inside(x, z))
        if d < .6 or not w.free(x, z, .7, .9):
            continue
        if i % 5 == 0:
            k.crystal(x, t.height(x, z), z, r.uniform(.35, .65), [(.42, .84, .92), (.62, .56, .96)][i % 2])
        elif i % 5 < 3:
            k.mushroom(x, z, r.uniform(.6, 1.2), (.40, .86, .84))
        elif d < 2.2:
            k.rock(x, z, r.uniform(.25, .5), (.30, .31, .40))
    # órgão de cristal no coração
    for i in range(9):
        a = math.pi + (i + .5) * math.pi / 9
        x, z = -3 + math.cos(a) * 5.2, -29.4 + math.sin(a) * 2.4
        h = 1.4 + 2.2 * math.sin((i + .5) / 9 * math.pi)
        k.tube([(x, t.height(x, z) - .2, z), (x, t.height(x, z) + h * .8, z), (x, t.height(x, z) + h, z)], [.5, .42, .05], (.44, .76, .94), 6, (.86, .98, 1), smooth=False)
        k.shade(x, z, .7, h * .3)
        w.hit(x, z, .62, "ruin")
    w.pedestal = 1.6
    k.box(-3, t.height(-3, -29) - .1, -29, 1.6, .5, 1.6, (.34, .36, .46), bevel=.14)
    for x in (-5.5, -.5):
        k.pillar(x, -13.5, 2.7, .6, (.38, .40, .50), None)
        w.hit(x, -13.5, .8, "ruin")
    w.mark(cx, cz, "echo_lake")
    w.mark(-3, -29, "echo_heart")
    device(w, "crystal", 1, -18, 3)
    device(w, "crystal", 2, -9.4, -6.6)
    device(w, "crystal", 3, 11.8, 2)
    w.pois += [{"id": "vault-1", "kind": "cache", "x": -10.6, "z": -24}, {"id": "ore-1", "kind": "ore", "x": -13.6, "z": 11.4}, {"id": "ore-2", "kind": "ore", "x": 8.4, "z": 11.2},
               {"id": "ore-3", "kind": "ore", "x": 7.6, "z": -6}, {"id": "ore-4", "kind": "ore", "x": 5.4, "z": -21.4}]
    w.gates.append({"id": "gate-1", "x": -3, "z": -13.5, "w": 3.8, "d": .9})
    w.anchors.update({"west": {"x": -15, "z": 7}, "north": {"x": 1, "z": -7.6}, "east": {"x": 9.6, "z": 6}, "heart": {"x": -3, "z": -22.5}})
    w.hazards += [{"x": -16.5, "z": 2, "r": 7.5}, {"x": -3, "z": -8.5, "r": 6}, {"x": 11, "z": 3, "r": 7.5}, {"x": -3, "z": -23, "r": 7}]
    w.plinths((.36, .38, .48))
