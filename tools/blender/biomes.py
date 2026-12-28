"""Composição autoral dos mundos: topologia, paleta, marcos e regras de vegetação.

Coordenadas do jogo: x para leste, z para o sul. Limites jogáveis: x -39..21, z -39..39.
Regras de composição: trilhas ligam lugares; copas nunca nascem na frente (sul) de uma trilha;
clareiras de combate ficam livres; a borda do mapa é mata, encosta ou mar, nunca um corte.
"""
import math

import numpy as np

from terrain import Terrain, smooth, noise, dist_poly, catmull

SPAWN, EXIT = (-3, 26), (-3, 30)

GREEN = dict(base=(.45, .60, .27), dark=(.33, .49, .24), light=(.57, .69, .33), warm=(.60, .64, .30), cliff=(.50, .47, .38),
             edge=(.44, .42, .24), path=(.72, .57, .37), path_light=(.81, .68, .47), pebble=(.60, .54, .45),
             shore=(.66, .60, .41), wet=(.42, .42, .32), bed=(.24, .38, .36), shadow=(.50, .58, .66))
DEEP = dict(GREEN, base=(.31, .48, .29), dark=(.22, .37, .26), light=(.42, .57, .31), warm=(.44, .47, .25), edge=(.31, .32, .20),
            path=(.55, .43, .30), path_light=(.65, .53, .38), shore=(.45, .44, .32), shadow=(.45, .54, .64))
AUTUMN = dict(GREEN, base=(.64, .60, .28), dark=(.52, .51, .25), light=(.76, .70, .36), warm=(.77, .57, .27), edge=(.50, .42, .23),
              path=(.72, .55, .37), path_light=(.82, .67, .47), shadow=(.56, .54, .62))
SAND = dict(base=(.86, .76, .54), dark=(.78, .67, .45), light=(.92, .84, .63), warm=(.80, .72, .46), cliff=(.60, .52, .42),
            edge=(.72, .60, .40), path=(.90, .80, .60), path_light=(.95, .87, .69), pebble=(.72, .62, .50),
            shore=(.76, .66, .47), wet=(.62, .56, .43), bed=(.20, .50, .53), shadow=(.62, .60, .68), stroke=.07)
ASH = dict(base=(.36, .32, .33), dark=(.27, .24, .27), light=(.46, .40, .39), warm=(.48, .34, .28), cliff=(.24, .21, .24),
           edge=(.29, .24, .24), path=(.56, .47, .41), path_light=(.65, .56, .48), pebble=(.38, .33, .33),
           shore=(.34, .20, .17), wet=(.40, .16, .10), bed=(.60, .20, .08), shadow=(.52, .48, .60), stroke=.10)
HIGH = dict(base=(.42, .54, .48), dark=(.32, .43, .44), light=(.54, .64, .54), warm=(.55, .55, .50), cliff=(.45, .46, .52),
            edge=(.44, .46, .44), path=(.66, .65, .63), path_light=(.75, .74, .71), pebble=(.52, .53, .56),
            shore=(.56, .57, .55), wet=(.40, .45, .48), bed=(.22, .34, .46), shadow=(.48, .53, .70), stroke=.10)

STONE, MOSS = (.60, .60, .55), (.40, .55, .24)


def blob_lake(cx, cz, rx, rz, seed):
    return lambda x, z: (np.hypot((x - cx) / rx, (z - cz) / rz) - 1) * min(rx, rz) + (noise(seed, x, z, 7) - .5) * 3.2


def shoreline(fn):
    """Mar a leste: distância até a costa x = fn(z)."""
    return lambda x, z: fn(z) - x


class World:
    def __init__(self, k_factory, seed):
        self.seed = seed
        self.colliders, self.decks, self.landmarks, self.decals = [], [], [], []
        self.spec = {}
        self.pois, self.gates, self.anchors, self.hazards = [], [], {}, []
        self.vents, self.winds, self.rooms, self.bounds, self.keep = [], [], [], [-39, 21, -39, 39], None
        self.exit, self.indoor = EXIT, False
        self.objective = (3.5, -16)
        self.extra = []  # pontos fixos somados aos sorteados
        self.pedestal = 1.5  # lado da base da relíquia; define também o colisor
        self.make_kit = k_factory

    lake = staticmethod(lambda *a: blob_lake(*a))

    def vegetate(self, *a):
        vegetate(self, *a)

    # -- registro ------------------------------------------------------------
    def begin(self, **spec):
        self.spec = spec
        self.t = Terrain(self.seed, spec)
        self.k = self.make_kit(self.seed, self.t.height)
        self.path_pts = np.concatenate([p for p, _ in self.t.paths])
        return self.t, self.k

    def hit(self, x, z, r, kind):
        self.colliders.append({"x": round(x, 2), "z": round(z, 2), "r": round(r, 2), "kind": kind})

    def hit_rect(self, x, z, w, d, kind="building"):
        """Retângulo aproximado por círculos na borda."""
        r = min(w, d) / 2
        nx, nz = max(1, math.ceil(w / (r * 1.3))), max(1, math.ceil(d / (r * 1.3)))
        for i in range(nx):
            for j in range(nz):
                px = x if nx == 1 else x - w / 2 + r + (w - 2 * r) * i / (nx - 1)
                pz = z if nz == 1 else z - d / 2 + r + (d - 2 * r) * j / (nz - 1)
                self.hit(px, pz, r * 1.04, kind)

    def mark(self, x, z, kind):
        self.landmarks.append({"x": x, "z": z, "kind": kind})

    def deck(self, x0, x1, z0, z1, y, axis="z", arch=0.0):
        d = {"minX": x0, "maxX": x1, "minZ": z0, "maxZ": z1, "y": y, "arch": arch, "axis": axis}
        self.decks.append(d)
        return lambda t: y + arch * math.sin(math.pi * min(1, max(0, t)))

    def free(self, x, z, pad=1.2, water=1.0):
        if self.keep and self.keep(x, z):
            return False
        t = self.t
        a = (np.array([float(x)]), np.array([float(z)]))
        if t.path_dist(*a)[0] < pad or t.water_dist(*a)[0] < water:
            return False
        if any(math.hypot(x - p[0], z - p[1]) < p[2] + pad * .4 for p in t.pads):
            return False
        return all(math.hypot(x - c["x"], z - c["z"]) > c["r"] + pad * .55 for c in self.colliders)

    def occludes(self, x, z, h):
        """A copa em (x, z) cobriria uma trilha ou clareira para a câmera ao sul?"""
        reach = h * 1.73
        dz = z - self.path_pts[:, 1]
        if np.any((np.abs(self.path_pts[:, 0] - x) < 2.6) & (dz > 0) & (dz < reach)):
            return True
        return any(abs(p[0] - x) < p[2] + .5 and 0 < z - p[1] < reach + p[2] * .3 for p in self.t.pads)

    def scatter(self, n, fn, pad=1.2, box=(-60, 58, -60, 58), cluster=None, tall=0.0, gap=0.0, water=1.0):
        """Distribuição por rejeição com agrupamento por ruído e distância mínima."""
        r, put, tries = self.k.rng, [], 0
        while len(put) < n and tries < n * 30:
            tries += 1
            x, z = r.uniform(box[0], box[1]), r.uniform(box[2], box[3])
            inside = -39 < x < 21 and -39 < z < 39
            if cluster and noise(self.seed + cluster[0], np.array([x]), np.array([z]), cluster[1])[0] < (cluster[2] if inside else cluster[2] - .3):
                continue
            if gap and any((x - a) ** 2 + (z - b) ** 2 < gap * gap for a, b in put):
                continue
            if not self.free(x, z, pad, water) or (tall and self.occludes(x, z, tall)):
                continue
            put.append((x, z))
            fn(x, z, inside, len(put))

    # -- receitas de vegetação ----------------------------------------------
    def grass(self, n, tip, box=(-46, 26, -50, 47), cluster=(71, 5, .42), pad=.25, s=1.0):
        def put(x, z, inside, i):
            c = self.t.sample(x, z)
            self.k.tuft(x, z, s * self.k.rng.uniform(.8, 1.35), tuple(v * .86 for v in c), tip, 4)
        self.scatter(n, put, pad, box, cluster, water=.4)

    def flowers(self, n, petals, cluster=(83, 6, .60)):
        self.scatter(n, lambda x, z, i, k: self.k.flower(x, z, self.k.rng.uniform(1.0, 1.5), petals[int(noise(self.seed + 91, np.array([x]), np.array([z]), 6)[0] * len(petals)) % len(petals)]), .3, (-42, 24, -44, 44), cluster, water=.5)

    def trees(self, n, kinds, trunk, tones, gap=2.6, scale=(.85, 1.25), cluster=(61, 9, .44), tall=5.2, box=(-60, 58, -60, 58), solid=.46):
        r = self.k.rng

        def put(x, z, inside, i):
            s = r.uniform(*scale)
            kind = r.choice(kinds)
            tone = tones[int(noise(self.seed + 77, np.array([x]), np.array([z]), 11)[0] * len(tones)) % len(tones)]
            if kind == "broad":
                self.k.broadleaf(x, z, s, trunk, tone, 6 if inside else 4, r.uniform(-.08, .08))
            elif kind == "conifer":
                self.k.conifer(x, z, s * 1.05, trunk, tone, 5 if inside else 4)
            elif kind == "slim":
                self.k.conifer(x, z, s * 1.15, trunk, tone, 6, .68)
            elif kind == "palm":
                self.k.palm(x, z, s, trunk, tone, r.uniform(.5, 1.5))
            elif kind == "dead":
                self.k.deadtree(x, z, s * 1.05, trunk)
            if inside:
                self.hit(x, z, solid * s, "tree")
        self.scatter(n, put, 1.5, box, cluster, tall, gap)

    def rocks(self, n, color, moss=None, size=(.4, 1.15), cluster=None, box=(-46, 26, -48, 46)):
        r = self.k.rng

        def put(x, z, inside, i):
            s = r.uniform(*size)
            self.k.rock(x, z, s, color, moss if s > .55 else None)
            if inside and s > .5:
                self.hit(x, z, .82 * s, "rock")
        self.scatter(n, put, .7, box, cluster, gap=2.0)

    def bushes(self, n, tones, berries=None, cluster=(67, 7, .46)):
        r = self.k.rng
        self.scatter(n, lambda x, z, i, k: self.k.bush(x, z, r.uniform(.75, 1.25), tones, berries if k % 4 == 0 else None), .55, (-48, 28, -50, 48), cluster, gap=1.3)

    def ferns(self, n, color):
        r = self.k.rng
        self.scatter(n, lambda x, z, i, k: self.k.fern(x, z, r.uniform(.7, 1.15), color), .35, (-44, 26, -46, 45), (69, 6, .5), gap=.7)

    def plinths(self, color, moss=None):
        """Marcos do círculo de extração; o anel ativo é desenhado pelo renderer conforme o estado."""
        ex, ez = self.exit
        for k in range(6):
            a = k * math.tau / 6 + math.pi / 6
            x, z = ex + math.cos(a) * 2.75, ez + math.sin(a) * 2.35
            h = .95 if math.sin(a) < 0 else .42
            self.k.box(x, self.t.height(x, z) - .1, z, .5, h + .1, .5, color, yaw=-a, bevel=.12)
            if moss:
                self.k.blob(x, self.t.height(x, z) + .02, z + .22, .34, .12, .2, moss, 0, .2)
            self.k.shade(x, z, .42, h * .5, .8)

        def ring(x, z, blend, mid, fine):
            d = np.hypot(x - ex, z - ez)
            blend(tuple(c * .92 for c in color), smooth(2.35, 2.2, d) * .75)
            blend(tuple(c * .62 for c in color), smooth(.10, .03, np.abs(d - 2.2)) * .8 + smooth(.07, .02, np.abs(d - 1.35)) * .7)
            ang = np.arctan2(z - ez, x - ex)
            joint = np.abs(((ang * 12 / math.tau) % 1) - .5) * 2
            blend(tuple(c * .62 for c in color), smooth(.90, .97, joint) * (d > 1.35) * (d < 2.2) * .7)
        self.decals.append(ring)

    def tiles(self, cx, cz, w, d, color, joint, size=1.15, round_=False):
        """Lajes pintadas com desgaste."""
        seed = self.seed

        def fn(x, z, blend, mid, fine):
            if round_:
                e = w / 2 - np.hypot(x - cx, (z - cz) * w / d)
            else:
                e = np.minimum(w / 2 - np.abs(x - cx), d / 2 - np.abs(z - cz))
            e = e + (mid - .5) * 1.3 + (fine - .5) * .5
            m = smooth(0, .35, e)
            row = np.floor(z / size)
            u, v = (x / size + (row % 2) * .5) % 1, (z / size) % 1
            cell = noise(seed + 101, np.floor(x / size + (row % 2) * .5) * 7.0, row * 5.0, 1.0)
            blend(color, m)
            blend(tuple(c * 1.13 for c in color), m * smooth(.55, .9, cell) * .8)
            blend(tuple(c * .88 for c in color), m * smooth(.4, .1, cell) * .7)
            g = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * size
            blend(joint, m * smooth(.10, .035, g + (fine - .5) * .05) * .85)
        self.decals.append(fn)

    def finish_paint(self, size):
        return self.t.paint(size, self.k.casters, self.decals)


# --- mundos ---------------------------------------------------------------

LEAF = [[(.26, .50, .20), (.33, .58, .22), (.44, .66, .24)], [(.22, .46, .24), (.28, .53, .25), (.38, .62, .27)]]
PINE = [[(.13, .36, .27), (.17, .42, .28)], [(.18, .42, .24), (.22, .47, .26)]]
BARK = (.40, .27, .18)


def forest(w):
    """Floresta de Âmbar: clareira de entrada, riacho com ponte e santuário em ruínas."""
    w.objective = (3.5, -16)
    ox, oz = w.objective
    t, k = w.begin(
        ground=GREEN, relief=1.0, rim=2.4, east=30,
        paths=[([(-3, 33), (-3, 26), (-2.2, 17), (-3, 9), (-3, -3), (-5, -9), (-1, -13), (3.5, -16)], 3.4),
               ([(-3, 11), (-10, 13), (-18, 13), (-22.5, 8), (-22.5, -3), (-20, -13), (-10, -18.5), (3.5, -17)], 2.3),
               ([(-20, -13), (-22, -21), (-22, -26)], 1.9)],
        rivers=[([(-70, 7), (-46, 3), (-32, 5), (-22, 1.5), (-12, 4.5), (-3, 2), (7, 4), (16, 0), (30, -3)], 3.6)],
        lakes=[blob_lake(33, -2, 14, 26, w.seed)],
        pads=[(ox, oz, 5.6, .32), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-22, -28, 5.0, .2), (-3, 18, 3.5, 0)])
    f = w.deck(-4.8, -1.2, -1.2, 5.4, .10, "z", .34)
    k.bridge(-3, -1.2, 5.4, 3.6, f, (.56, .38, .22))
    g = w.deck(-23.7, -21.3, -2.2, 5.2, .06, "z", .14)
    k.bridge(-22.5, -2.2, 5.2, 2.4, g, (.50, .35, .22), rail=False)
    ruin(w, ox, oz)
    ancient_oak(w, -22, -29)
    w.plinths(STONE, MOSS)
    campsite(w, 4.6, 23)
    w.mark(-3, 2, "wood_bridge")
    vegetate(w, ["broad", "broad", "conifer"], LEAF, PINE, 150, [(.95, .84, .36), (.93, .93, .90), (.80, .52, .78)])


def ruin(w, x, z):
    k, t = w.k, w.t
    w.tiles(x, z + .2, 10.4, 8.4, (.62, .62, .56), (.36, .42, .26), 1.2)
    y = t.height(x, z)
    for sx, h, br in ((-2.7, 3.0, False), (2.7, 3.0, False)):
        k.pillar(x + sx, z - 3.0, h, .5, STONE, MOSS, br)
        w.hit(x + sx, z - 3.0, .85, "ruin")
    k.arch(x, z - 3.0, y + 3.65, 5.4, 1.9, 1.05, STONE, MOSS, missing=(6, 7))
    for sx, sz, h in ((-4.6, .4, 1.5), (4.6, -.2, 2.3), (-4.4, 3.4, .9)):
        k.pillar(x + sx, z + sz, h, .42, STONE, MOSS, True)
        w.hit(x + sx, z + sz, .72, "ruin")
    # parede de fundo quebrada em degraus
    for i in range(9):
        bx = x - 6.2 + i * .92
        rows = [3, 3, 2, 0, 0, 0, 0, 1, 3][i] if i < 9 else 0
        for q in range(rows):
            k.box(bx + (q % 2) * .2, y - .1 + q * .56, z - 4.6, .9, .56, .7, STONE, yaw=k.rng.uniform(-.04, .04))
        if rows:
            w.hit(bx, z - 4.6, .55, "ruin")
            k.shade(bx, z - 4.6, .6, rows * .3)
            k.blob(bx, y + rows * .56 - .08, z - 4.55, .46, .1, .34, MOSS, 0, .2)
    w.pedestal = 1.9
    k.box(x, y - .15, z, 1.9, .36, 1.9, (.55, .55, .52), bevel=.12)
    k.box(x, y + .2, z, 1.25, .34, 1.25, (.66, .65, .58), bevel=.1)
    for sx in (-1, 1):
        lamp_bowl(w, x + sx * 2.4, z + 2.6)
    w.mark(x, z, "ruin_arch")


def lamp_bowl(w, x, z, flame=(1, .74, .30)):
    k = w.k
    y = w.t.height(x, z)
    k.column(x, y - .1, z, .2, .15, .75, STONE, 8)
    k.column(x, y + .62, z, .2, .38, .22, (.42, .36, .30), 8)
    k.blob(x, y + .98, z, .2, .32, .2, flame, 0, .1, .5, dark=.05, light=.5)
    k.shade(x, z, .4, .2, .8)
    w.hit(x, z, .35, "ruin")


def ancient_oak(w, x, z):
    k = w.k
    k.broadleaf(x, z, 2.5, (.38, .27, .19), [(.42, .56, .20), (.52, .64, .22), (.66, .70, .26)], 8)
    w.hit(x, z, 1.35, "tree")
    for i in range(7):
        a = i * math.tau / 7 + .3
        sx, sz = x + math.cos(a) * 4.9, z + 1 + math.sin(a) * 3.9
        if math.sin(a) > .75:
            continue
        k.box(sx, w.t.height(sx, sz) - .15, sz, .65, k.rng.uniform(.9, 1.7), .45, STONE, yaw=a, tilt=k.rng.uniform(-.08, .08), bevel=.16)
        w.hit(sx, sz, .5, "ruin")
        k.shade(sx, sz, .5, .7)
    for i in range(6):
        a = i * 1.1
        k.mushroom(x + math.cos(a) * 2.2, z + 1.2 + abs(math.sin(a)) * 1.5, k.rng.uniform(.9, 1.6), (.86, .50, .26))
    w.mark(x, z, "ancient_oak")


def campsite(w, x, z):
    """Acampamento da divisão ao lado da entrada."""
    k = w.k
    y = w.t.height(x, z)
    v = [(-1.5, 0, 1.3), (1.5, 0, 1.3), (1.5, 0, -1.3), (-1.5, 0, -1.3), (0, 1.75, 1.45), (0, 1.75, -1.3)]
    pts = k.rot(np.array(v, float), .25) + (x, y, z)
    k.add(pts, [(1, 2, 5, 4), (3, 0, 4, 5), (2, 3, 5)], [(.66, .40, .20), (.78, .50, .24), (.60, .36, .20), (.72, .44, .22), (.93, .74, .42), (.88, .66, .36)])
    k.add(k.rot(np.array([(-1.1, .02, 1.05), (1.1, .02, 1.05), (0, 1.5, 1.2)], float), .25) + (x, y, z), [(0, 1, 2)], (.24, .19, .17))
    w.hit(x, z, 1.35, "building")
    k.shade(x, z, 1.7, .6)
    k.box(x + 2.1, w.t.height(x + 2.1, z + .5) - .05, z + .5, .85, .62, .62, (.55, .38, .22), yaw=.3)
    k.box(x + 2.2, w.t.height(x + 2.1, z + .5) + .55, z + .5, .6, .42, .5, (.62, .45, .27), yaw=-.2)
    w.hit(x + 2.1, z + .5, .5, "building")
    k.shade(x + 2.1, z + .5, .7, .4)
    fx, fz = x - 1.2, z + 2.5
    for i in range(7):
        a = i * math.tau / 7
        k.rock(fx + math.cos(a) * .5, fz + math.sin(a) * .42, .2, (.45, .44, .42))
    k.blob(fx, w.t.height(fx, fz) + .22, fz, .2, .34, .2, (1, .62, .22), 0, .2, .6, dark=.05, light=.5)


def vegetate(w, kinds, leaf, pine, n, petals, trunk=BARK, scale=(.85, 1.25), grass_tip=(.76, .84, .42), berries=(.86, .30, .28)):
    r = w.k.rng
    groups = leaf if "conifer" not in kinds else leaf + pine
    # Coníferas e folhosas recebem paletas próprias, sorteadas por manchas do bosque.
    w.trees(int(n * .62), [q for q in kinds if q == "broad"] or kinds, trunk, leaf, 3.0, scale)
    if pine:
        w.trees(int(n * .38), ["conifer"], trunk, pine, 2.5, scale, (62, 10, .5))
    w.rocks(34, (.56, .56, .52), MOSS)
    w.bushes(70, groups[0], berries)
    w.ferns(90, leaf[0][1])
    w.scatter(9, lambda x, z, i, q: (w.k.log(x, z, r.uniform(1.8, 2.8), r.uniform(.24, .34), r.uniform(-.5, .5), trunk, MOSS), w.hit(x, z, .7, "rock")), 1.2, (-36, 20, -36, 36), gap=8)
    w.scatter(26, lambda x, z, i, q: w.k.mushroom(x, z, r.uniform(.8, 1.4), [(.84, .38, .26), (.88, .66, .34)][q % 2]), .5, (-38, 20, -38, 38), (73, 5, .6))
    w.flowers(210, petals)
    w.finish = lambda: w.grass(1500, grass_tip)


def canopy(w):
    """Bosque das Copas: mata alta e escura em volta de um lago; o posto fica no alto de uma árvore."""
    w.objective = (3.5, -17)
    ox, oz = w.objective
    t, k = w.begin(
        ground=DEEP, relief=1.15, rim=3.0,
        paths=[([(-3, 33), (-3, 26), (-3, 18), (-9, 12), (-15, 4), (-14, -5), (-7, -12), (3.5, -16)], 3.0),
               ([(-3, 18), (4, 12), (10, 5), (11, -4), (8, -11), (3.5, -16)], 2.4),
               ([(-15, 4), (-24, 1), (-30, -6)], 1.9)],
        rivers=[([(2, 0), (4, 6), (9, 10), (18, 9), (30, 12), (60, 10)], 2.6)],
        lakes=[blob_lake(-1.5, 1.5, 9.0, 7.6, w.seed), blob_lake(48, 0, 18, 60, w.seed)],
        pads=[(ox, oz, 5.4, .3), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.2, 0), (-31, -7, 4.0, .1)])
    f = w.deck(6.4, 9.0, 6.0, 13.2, .10, "z", .28)
    k.bridge(7.7, 6.0, 13.2, 2.6, f, (.46, .34, .22))
    # árvore-mirante
    hx, hz = ox + .4, oz - 4.4
    y = t.height(hx, hz)
    k.tube([(hx, y - .2, hz), (hx + .1, y + 3, hz), (hx, y + 7.2, hz)], [1.75, 1.25, .9], (.36, .26, .19), 11)
    for a in range(7):
        q = a * math.tau / 7
        k.tube([(hx + math.cos(q) * 3.0, y - .15, hz + math.sin(q) * 2.4), (hx + math.cos(q) * 1.0, y + 1.0, hz + math.sin(q) * .9)], [.16, .5], (.36, .26, .19), 6)
    for a in range(16):
        q = a * math.tau / 16
        k.box(hx + math.cos(q) * 2.0, y + 3.3, hz + math.sin(q) * 1.9, .95, .16, 1.5, (.55, .40, .25), yaw=-q + math.pi / 2)
    for a in range(12):
        q = a * math.tau / 12
        k.box(hx + math.cos(q) * 2.6, y + 3.45, hz + math.sin(q) * 2.5, .12, .75, .12, (.40, .28, .18), bevel=.02)
        q2 = (a + 1) * math.tau / 12
        k.tube([(hx + math.cos(q) * 2.6, y + 4.12, hz + math.sin(q) * 2.5), (hx + math.cos(q2) * 2.6, y + 4.12, hz + math.sin(q2) * 2.5)], [.06, .06], (.50, .36, .22), 5)
    for s in range(9):
        k.box(hx + 1.7 + .05 * s, y + .15 + s * .36, hz + 2.6 - s * .13, .8, .1, .16, (.58, .42, .26), bevel=.02)
    for a in range(7):
        q = a * math.tau / 7
        k.blob(hx + math.cos(q) * 2.5, y + 7.4 + (a % 2) * .7, hz + math.sin(q) * 2.2, 1.9, 1.4, 1.8, [(.20, .42, .22), (.27, .50, .24)][a % 2], 1, .13, .4)
    k.blob(hx, y + 9.0, hz, 2.5, 1.7, 2.3, (.36, .58, .26), 1, .13, .5)
    k.shade(hx, hz, 3.4, 5.5)
    k.shade(hx, hz, 2.4, .3)
    w.hit(hx, hz, 2.1, "tree")
    w.pedestal = 1.5
    k.box(ox, t.height(ox, oz) - .1, oz, 1.5, .5, 1.5, (.44, .32, .22), bevel=.14)
    for sx in (-2.4, 2.4):
        k.lamp(ox + sx, oz + 2.2, (.75, 1, .72))
        w.hit(ox + sx, oz + 2.2, .3, "ruin")
    w.mark(hx, hz, "tree_tower")
    w.mark(7.7, 9.5, "wood_bridge")
    # vitórias-régias
    for i in range(16):
        a, d = k.rng.uniform(0, math.tau), k.rng.uniform(1, 6.5)
        x, z = -1.5 + math.cos(a) * d, 1.5 + math.sin(a) * d * .8
        if t.height(x, z) < -.6:
            k.column(x, -.37, z, .5, .55, .04, (.34, .58, .30), 9)
            if i % 4 == 0:
                k.blob(x, -.22, z, .2, .15, .2, (.95, .70, .80), 0, .15, light=.4)
    ring = [(-31 + math.cos(a) * 2.6, -7 + math.sin(a) * 2.2) for a in np.linspace(0, math.tau, 12, endpoint=False)]
    for x, z in ring:
        k.mushroom(x, z, k.rng.uniform(1.6, 2.6), (.56, .44, .74))
    w.mark(-31, -7, "mushroom_ring")
    w.plinths((.50, .54, .48), MOSS)
    vegetate(w, ["broad", "conifer"], [[(.17, .38, .21), (.22, .45, .22), (.31, .53, .24)], [(.15, .36, .26), (.20, .43, .27), (.27, .50, .28)]],
             [[(.09, .29, .25), (.12, .34, .26)]], 175, [(.70, .60, .90), (.92, .92, .86)], (.33, .24, .19), (1.0, 1.55), (.50, .68, .34), (.50, .52, .90))


def autumn(w):
    """Trilha Sul: campos dourados, cercas e o velho moinho d'água."""
    w.objective = (3.5, -16)
    ox, oz = w.objective
    t, k = w.begin(
        ground=AUTUMN, relief=.8, rim=2.0,
        paths=[([(-3, 33), (-3, 26), (-1, 18), (4, 10), (3, 2), (-4, -6), (-3, -13), (3.5, -15)], 3.2),
               ([(3, 2), (-8, 3), (-18, 6), (-26, 2)], 2.2),
               ([(-4, -6), (-14, -12), (-20, -22)], 2.0)],
        rivers=[([(-70, -28), (-40, -26), (-24, -30), (-8, -24), (4, -21.6), (12, -22), (22, -16), (40, -14), (70, -14)], 3.4)],
        pads=[(ox, oz, 4.4, .12), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.2, 0), (-28, 2, 4.4, .15), (12.5, -14.5, 3.4, .2)])
    # moinho à beira do riacho
    hx, hz = 9.6, -17.4
    k.house(hx, hz, 5.4, 3.8, 2.7, (.86, .78, .62), (.62, .30, .20), (.42, .28, .18), (1, .84, .50), 2.1, door=-.9, sign=(.92, .74, .34))
    w.hit_rect(hx, hz, 5.8, 4.2)
    wx, wz, wy = hx - 3.35, hz - .6, .75
    for i in range(12):
        a, a2 = i * math.tau / 12, (i + 1) * math.tau / 12
        p = lambda q, r_: (wx, wy + math.sin(q) * r_, wz + math.cos(q) * r_)
        k.tube([p(a, .15), p(a, 1.75)], [.06, .06], (.46, .32, .20), 4)
        for r_ in (1.35, 1.75):
            k.tube([p(a, r_), p(a2, r_)], [.08, .08], (.52, .36, .22), 4)
        q = p(a, 1.72)
        k.box(q[0], q[1] - .05, q[2], .75, .1, .42, (.58, .42, .26), bevel=.02, tilt=-a)
    w.hit(wx, wz, 1.2, "building")
    w.mark(hx, hz, "watermill")
    w.pedestal = 1.4
    k.box(ox, t.height(ox, oz) - .1, oz, 1.4, .5, 1.4, (.55, .53, .48), bevel=.12)
    # lavoura e fardos
    def crop(x, z, blend, mid, fine):
        m = smooth(0, .4, np.minimum(6.2 - np.abs(x + 15.5), 5.2 - np.abs(z - 16)) + (mid - .5))
        blend((.56, .42, .26), m)
        blend((.44, .32, .21), m * smooth(.35, .6, np.abs(((z * .9) % 1) - .5) * 2))
    w.decals.append(crop)
    for i in range(9):
        for j in range(9):
            x, z = -20.7 + i * 1.3, 11.6 + j * 1.11
            k.tuft(x, z, 2.1, (.66, .52, .22), (.96, .82, .40), 7)
    k.fence(-22.2, 10.2, -9.2, 10.2, (.52, .38, .25))
    k.fence(-22.2, 10.2, -22.2, 21.6, (.52, .38, .25))
    for i in range(14):
        w.hit(-22.2 + i, 10.2, .4, "building")
    for i in range(12):
        w.hit(-22.2, 10.2 + i, .4, "building")
    for x, z in ((-25.6, .2), (-27.4, 3.6), (-30.2, .8), (-29.6, 3.9)):
        y = t.height(x, z)
        k.tube([(x - .75, y + .7, z), (x + .75, y + .7, z)], [.78, .78], (.88, .72, .34), 11, smooth=False)
        k.shade(x, z, 1.0, .5)
        w.hit(x, z, .9, "rock")
    scarecrow(w, -15.5, 15.6)
    # pequeno cais de pesca no fim da trilha do riacho
    g = w.deck(-21.6, -19.2, -28.6, -23.2, .08, "z")
    k.bridge(-20.4, -28.6, -23.2, 2.4, g, (.58, .43, .28), rail=False)
    k.box(-21.0, .08, -24.0, .5, .5, .5, (.62, .44, .27), yaw=.3)
    k.tube([(-19.6, .1, -28.0), (-19.2, 1.5, -29.6), (-18.8, 1.8, -31.4)], [.05, .03, .015], (.40, .28, .18), 4)
    w.mark(-20.4, -26, "fishing_dock")
    w.mark(-28, 2, "hay_field")
    w.plinths((.60, .57, .50), MOSS)
    tones = [[(.80, .42, .16), (.88, .54, .20), (.94, .68, .28)], [(.72, .30, .16), (.82, .38, .18), (.90, .50, .22)], [(.62, .60, .20), (.74, .68, .24), (.86, .76, .32)]]
    vegetate(w, ["broad"], tones, [[(.30, .42, .22), (.36, .48, .24)]], 120, [(.96, .74, .30), (.90, .44, .28), (.95, .93, .86)], (.44, .30, .20), (.85, 1.3), (.96, .84, .46))


def scarecrow(w, x, z):
    k = w.k
    y = w.t.height(x, z)
    k.box(x, y, z, .14, 1.9, .14, (.45, .32, .20))
    k.box(x, y + 1.15, z, 1.6, .12, .12, (.45, .32, .20))
    k.box(x, y + .75, z + .04, .75, .7, .3, (.40, .46, .58))
    k.blob(x, y + 1.75, z, .26, .28, .26, (.88, .74, .48), 0, .06)
    k.column(x, y + 1.92, z, .5, .46, .05, (.56, .38, .22), 9)
    k.column(x, y + 1.95, z, .26, .16, .34, (.56, .38, .22), 8)


def coast(w):
    """Porto das Marés: enseada, píer, farol e cabanas de pescadores."""
    w.objective = (2, -18)
    ox, oz = w.objective

    def shore(z):
        return 12.5 + 3.2 * np.sin(z * .12 + .6) + 1.4 * np.sin(z * .31) - 3.0 * np.exp(-((z - 20) / 7.0) ** 2)
    t, k = w.begin(
        ground=SAND, relief=1.0, rim=2.6,
        paths=[([(-3, 33), (-3, 26), (-4, 16), (-3.4, 6), (0, -5), (2, -12), (2, -18)], 3.4),
               ([(-3.4, 4), (3, 2), (9, 2), (13, 2)], 2.8),
               ([(0, -5), (-9, -8), (-18, -6), (-25, 1)], 2.2)],
        lakes=[lambda x, z: shore(z) - x],
        pads=[(ox, oz, 4.6, .2), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.4, 0), (8.6, -20, 3.2, .9), (-26, 2, 4.2, .1), (-13, 2, 6.5, .1)])
    f = w.deck(10.2, 20.9, .4, 3.6, .22, "x")
    k.bridge(2.0, 10.2, 21.6, 3.2, f, (.62, .47, .32), axis="x")
    interiors.ferry(k, 17.4, 5.2)
    w.extra.append({"id": "dock", "kind": "dock", "x": 17.4, "z": 2.2})
    w.mark(17.4, 2.2, "ferry_pier")
    k.box(20.2, .22, .8, .7, .55, .7, (.60, .42, .25), yaw=.2)
    k.box(19.3, .22, .7, .55, .42, .55, (.66, .48, .30), yaw=-.3)
    for x, z in ((20.2, .8), (19.3, .7)):
        w.hit(x, z, .4, "building")
    lighthouse(w, 9.0, -20.5)
    for x, z, wall, roof in ((-16, 0, (.90, .87, .78), (.26, .46, .56)), (-9.6, -.8, (.86, .72, .56), (.72, .36, .26))):
        k.house(x, z, 4.4, 3.4, 2.4, wall, roof, (.48, .36, .27), (1, .88, .56), 1.6, door=.0 if x < -12 else -.7)
        w.hit_rect(x, z, 4.8, 3.8)
    w.mark(-13, 0, "fisher_huts")
    # varal de redes e barcos
    for x in (-6.0, -3.9):
        pass
    for x, z, yaw, col in ((9.0, 12.8, .5, (.78, .34, .26)), (16.2, 7.6, -.3, (.28, .50, .62)), (17.5, -7.5, .9, (.90, .72, .34))):
        boat(w, x, z, yaw, col)
    w.pedestal = 1.4
    k.box(ox, t.height(ox, oz) - .1, oz, 1.4, .5, 1.4, (.62, .58, .50), bevel=.12)
    tidepools = [(-26, 2)]
    for x, z in tidepools:
        for i in range(9):
            a = i * math.tau / 9
            px, pz = x + math.cos(a) * 3.4, z + math.sin(a) * 2.6
            k.rock(px, pz, k.rng.uniform(.6, 1.0), (.58, .52, .46), (.40, .56, .42))
            if math.sin(a) < .6 and abs(math.cos(a)) < .95 or math.cos(a) < 0:
                w.hit(px, pz, .7, "rock")
        w.mark(x, z, "tide_pool")

    def pool(x, z, blend, mid, fine):
        d = np.hypot((x + 26) / 2.6, (z - 2) / 1.8) + (mid - .5) * .4
        blend((.62, .56, .43), smooth(1.15, 1.0, d))
        blend((.30, .62, .64), smooth(1.0, .85, d))
        blend((.50, .78, .76), smooth(.06, .0, np.abs(d - .86)) * .7)
    w.decals.append(pool)

    def dune(x, z, blend, mid, fine):
        m = smooth(-10, -24, x + (mid - .5) * 14) * smooth(.2, 1.6, w.t.path_dist(x, z))
        blend((.62, .68, .38), m * .85)
        blend((.50, .60, .32), m * smooth(.5, .75, mid) * .8)
    w.decals.insert(0, dune)
    w.plinths((.70, .65, .56))
    r = k.rng
    w.trees(64, ["palm"], (.56, .42, .28), [[(.30, .56, .28), (.38, .64, .30)], [(.24, .52, .32), (.34, .60, .34)]], 3.4, (.95, 1.35), (61, 9, .46), 4.2, (-60, 12, -60, 58), .34)
    w.trees(50, ["broad"], (.46, .34, .24), [[(.36, .56, .26), (.46, .64, .28), (.58, .70, .32)]], 3.2, (.75, 1.05), (63, 8, .42), 4.6, (-60, -24, -60, 58))
    w.rocks(34, (.60, .54, .48), None, (.4, 1.2))
    w.bushes(46, [(.42, .60, .28), (.52, .66, .32)], (.92, .46, .40))
    w.flowers(110, [(.95, .56, .44), (.97, .90, .70)])
    for i in range(60):  # conchas e estrelas na linha da maré
        z = r.uniform(-38, 38)
        x = float(shore(np.array([z]))[0]) - r.uniform(2.2, 4.6)
        y = t.height(x, z)
        if t.path_dist(np.array([x]), np.array([z]))[0] < .2:
            continue
        if i % 5 == 0:
            for a in range(5):
                q = a * math.tau / 5
                k.tube([(x, y + .05, z), (x + math.cos(q) * .28, y + .02, z + math.sin(q) * .28)], [.09, .02], (.92, .50, .36), 4)
        else:
            k.blob(x, y + .05, z, .14, .08, .11, [(.96, .88, .80), (.92, .72, .68)][i % 2], 0, .1, light=.3)
    for i in range(7):
        z = r.uniform(-34, 34)
        k.log(float(shore(np.array([z]))[0]) - 3.6, z, r.uniform(1.4, 2.4), .16, r.uniform(-.6, .6) + 1.2, (.70, .62, .52))
    w.finish = lambda: w.grass(900, (.86, .86, .50), (-46, 2, -50, 47), (71, 5, .5))


def lighthouse(w, x, z):
    k = w.k
    y = w.t.height(x, z)
    k.column(x, y - .5, z, 2.5, 2.3, 1.0, (.62, .58, .52), 14)
    h = 0
    for i in range(6):
        r0, r1 = 1.62 - i * .12, 1.62 - (i + 1) * .12
        k.column(x, y + .5 + h, z, r0, r1, 1.0, [(.95, .92, .85), (.80, .33, .25)][i % 2], 16, True)
        h += 1.0
    top = y + .5 + h
    k.column(x, top, z, 1.35, 1.35, .16, (.36, .34, .36), 14)
    for i in range(12):
        a = i * math.tau / 12
        k.box(x + math.cos(a) * 1.25, top + .1, z + math.sin(a) * 1.25, .07, .55, .07, (.30, .30, .33), bevel=.01)
    k.column(x, top + .14, z, .72, .72, 1.05, (1, .90, .55), 10)
    k.column(x, top + 1.15, z, 1.05, .12, .75, (.80, .33, .25), 12)
    k.blob(x, top + 2.0, z, .13, .13, .13, (.95, .82, .4), 0, 0)
    k.box(x, y + .45, z + 1.58, .95, 1.5, .2, (.40, .28, .20))
    k.box(x, y + 3.2, z + 1.32, .5, .7, .14, (.40, .55, .62))
    k.stairs(x, z + 2.0, y - .6, y + .45, 1.5, (.62, .58, .52), 3)
    w.hit(x, z, 2.45, "building")
    for q in range(6):
        k.shade(x, z, 1.7 - q * .1, q * 1.15, .9)
    w.mark(x, z, "lighthouse")


def boat(w, x, z, yaw, color):
    k = w.k
    y = max(w.t.height(x, z), -.42) - .05
    n = 7
    v, c = [], []
    for i in range(n):
        q = i / (n - 1)
        ww = .62 * math.sin(math.pi * (q * .82 + .14)) ** .7
        lift = .55 + .3 * abs(q - .5) ** 2 * 4 * .5
        px = (q - .5) * 3.0
        v += [(px, lift, -ww), (px, 0.02 + .15 * abs(q - .5) ** 2 * 4, -ww * .5), (px, 0.02 + .15 * abs(q - .5) ** 2 * 4, ww * .5), (px, lift, ww), (px, lift - .06, -ww * .8), (px, .16, 0), (px, lift - .06, ww * .8)]
        c += [(.95, .90, .78), color, color, (.95, .90, .78), (.55, .40, .26), (.44, .32, .21), (.55, .40, .26)]
    f = []
    for i in range(n - 1):
        a, b = i * 7, i * 7 + 7
        f += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1), (a + 2, a + 3, b + 3, b + 2), (a, b, b + 4, a + 4), (a + 4, b + 4, b + 5, a + 5), (a + 5, b + 5, b + 6, a + 6), (a + 6, b + 6, b + 3, a + 3)]
    k.add(k.rot(np.array(v), yaw) + (x, y, z), f, c)
    for q in (-.5, .45):
        p = k.rot(np.array([(q, .36, 0)]), yaw)[0]
        k.box(x + p[0], y + p[1], z + p[2], .26, .07, 1.0, (.66, .50, .33), yaw=yaw, bevel=.02)
    k.shade(x, z, 1.2, .2, .8)
    if w.t.height(x, z) > -.3:
        w.hit(x, z, 1.1, "building")


def base(w):
    """Base Âmbar: praça de pedra com serviços reconhecíveis à distância."""
    w.objective = (-3, -16)
    ox, oz = w.objective
    t, k = w.begin(
        services=True, ground=GREEN, relief=.7, rim=2.4, inner=.6,
        paths=[([(-3, 33), (-3, 26), (-3, 14), (-3, 4), (-3, -6), (-3, -16)], 3.4),
               ([(-15, 6.6), (-9, 6), (-3, 5), (3, 6), (10, 6.6)], 2.4),
               ([(-15, -7.4), (-9, -8), (-3, -8), (3, -8), (9.5, -8)], 2.4),
               ([(-3, 13), (4, 15), (13, 16)], 2.2)],
        lakes=[shoreline(lambda z: np.where(z < -38, 60, 0) + 20.5 - 4.6 * np.exp(-((z - 16) / 5.0) ** 2) + 2.2 * np.sin(z * .13) + 1.2 * np.sin(z * .37))],
        pads=[(-3, 0, 6.4, .05), (ox, oz, 4.4, .25), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.2, 0), (-14.5, 3, 4.6, .1), (10.5, 3, 4.6, .1), (-14.5, -11, 4.8, .1), (10.5, -11, 4.8, .1), *interiors.PADS])
    w.bounds, w.keep = [-39, 21, -62, 39], interiors.keep_out
    w.tiles(-3, 0, 13.6, 12.4, (.70, .67, .59), (.50, .52, .38), 1.25)
    w.tiles(ox, oz, 8.4, 7.4, (.68, .66, .60), (.48, .50, .40), 1.1, True)
    wood, glow = (.42, .29, .19), (1, .88, .55)
    # Laboratório: cúpula de observação e antena
    k.house(-14.5, 3, 6.0, 4.2, 2.7, (.88, .86, .78), (.26, .45, .44), wood, (.66, .92, .95), 1.7, sign=(.50, .82, .84), chimney=False)
    y = t.height(-14.5, 3)
    k.blob(-12.9, y + 4.5, 2.6, 1.05, .95, 1.05, (.58, .80, .82), 1, .0, light=.35)
    k.tube([(-16.6, y + 3.8, 2.6), (-16.6, y + 6.4, 2.6)], [.07, .04], (.45, .45, .47), 5)
    for yy, ww in ((5.3, 1.1), (5.8, .7)):
        k.box(-16.6, y + yy, 2.6, ww, .06, .06, (.50, .50, .52), bevel=.01)
    # Clínica: faixa clara e folha verde
    k.house(10.5, 3, 5.6, 4.2, 2.6, (.93, .90, .84), (.76, .40, .33), wood, glow, 1.7, sign=(.48, .76, .42), chimney=False)
    k.box(10.5, t.height(10.5, 3) + 2.3, 5.75, 5.9, .12, 1.1, (.95, .92, .86), tilt=.28)
    # Posto: toldo listrado, caixotes e barris
    k.house(-14.5, -11, 5.2, 4.0, 2.5, (.82, .66, .46), (.50, .34, .56), wood, glow, 1.6, sign=(.93, .74, .34))
    y = t.height(-14.5, -11)
    for i in range(8):
        k.box(-16.75 + i * .65, y + 2.15, -8.45, .64, .09, 1.3, [(.93, .88, .76), (.78, .36, .30)][i % 2], tilt=.3, bevel=.02)
    for x, z, s in ((-17.6, -7.6, .8), (-16.9, -7.2, .6), (-11.5, -7.6, .75)):
        k.box(x, t.height(x, z) - .05, z, s, s * .85, s, (.60, .43, .26), yaw=k.rng.uniform(-.4, .4))
        k.shade(x, z, s * .7, s * .4)
        w.hit(x, z, s * .6, "building")
    for x, z in ((-10.7, -7.9),):
        k.tube([(x, t.height(x, z), z), (x, t.height(x, z) + .45, z), (x, t.height(x, z) + .95, z)], [.34, .42, .34], (.50, .35, .22), 10)
        w.hit(x, z, .42, "building")
    for bx, bz, bw, bd in ((-14.5, 3, 6.4, 4.6), (10.5, 3, 6.0, 4.6), (-14.5, -11, 5.6, 4.4)):
        w.hit_rect(bx, bz, bw, bd)
    # Pátio de treino: arena de areia, cerca e alvos
    def sand(x, z, blend, mid, fine):
        d = np.hypot((x - 10.5) / 4.4, (z + 11) / 3.6) + (mid - .5) * .12
        blend((.84, .74, .53), smooth(1.02, .96, d))
        blend((.96, .93, .84), smooth(.035, .015, np.abs(d - .82)) * .8 + smooth(.03, .012, np.abs(d - .22)) * .8)
    w.decals.append(sand)
    k.fence(5.6, -15.0, 15.4, -15.0, wood)
    k.fence(15.4, -15.0, 15.4, -7.4, wood)
    k.fence(5.6, -15.0, 5.6, -10.6, wood)
    for i in range(11):
        w.hit(5.6 + i * .98, -15, .42, "building")
    for i in range(9):
        w.hit(15.4, -15 + i * .95, .42, "building")
    for i in range(5):
        w.hit(5.6, -15 + i * .95, .42, "building")
    for x, z in ((8.2, -13.2), (10.6, -13.6), (13, -13.2)):
        y = t.height(x, z)
        k.box(x, y - .05, z, .14, 1.0, .14, wood)
        k.tube([(x, y + .95, z - .1), (x, y + .95, z + .12)], [.52, .52], (.94, .90, .80), 12, smooth=False)
        k.tube([(x, y + .95, z + .1), (x, y + .95, z + .15)], [.34, .34], (.80, .34, .28), 12, smooth=False)
        k.tube([(x, y + .95, z + .13), (x, y + .95, z + .18)], [.15, .15], (.96, .80, .36), 10, smooth=False)
        k.shade(x, z, .5, .4)
        w.hit(x, z, .45, "building")
    # Torre-farol da pesquisa
    w.pedestal = 1.7
    k.box(ox, t.height(ox, oz) - .1, oz, 1.7, .5, 1.7, (.62, .60, .55), bevel=.14)
    for sx in (-1, 1):
        k.pillar(ox + sx * 3.0, oz - 1.6, 2.6, .38, (.72, .69, .62), None)
        w.hit(ox + sx * 3.0, oz - 1.6, .6, "ruin")
        banner(w, ox + sx * 3.0, oz - 1.1)
    # cais a leste e salas por dentro dos prédios
    f = w.deck(13.6, 20.9, 14.4, 17.6, .22, "x")
    k.bridge(16.0, 13.6, 21.6, 3.2, f, (.62, .47, .32), axis="x")
    interiors.ferry(k, 18.6, 19.3)
    w.extra.append({"id": "dock", "kind": "dock", "x": 18.4, "z": 16})
    w.mark(18.4, 16, "ferry_pier")
    interiors.furnish(w)
    # canteiros, lampiões e bancos
    for sx in (-1, 1):
        for sz in (-1, 1):
            px, pz = -3 + sx * 4.9, sz * 4.3
            k.box(px, t.height(px, pz) - .1, pz, 1.9, .42, 1.3, (.62, .60, .54), bevel=.1)
            for i in range(7):
                k.blob(px + k.rng.uniform(-.7, .7), t.height(px, pz) + .42, pz + k.rng.uniform(-.4, .4), .24, .2, .22, (.36, .58, .28), 0, .1, .1)
                k.blob(px + k.rng.uniform(-.7, .7), t.height(px, pz) + .56, pz + k.rng.uniform(-.4, .4), .1, .1, .1, [(.95, .76, .34), (.88, .44, .42), (.95, .93, .88)][i % 3], 0, .1, .15, light=.3)
            w.hit(px - .45, pz, .68, "building")
            w.hit(px + .45, pz, .68, "building")
            k.shade(px, pz, 1.15, .15)
            k.lamp(-3 + sx * 3.0, sz * 6.6 + (0 if sz < 0 else 1.5))
            w.hit(-3 + sx * 3.0, sz * 6.6 + (0 if sz < 0 else 1.5), .28, "building")
    for kind, x, z in (("research_lab", -14.5, 3), ("field_clinic", 10.5, 3), ("supply_post", -14.5, -11), ("training_yard", 10.5, -11)):
        w.mark(x, z, kind)
    w.plinths((.68, .66, .60), None)
    vegetate(w, ["broad", "broad", "conifer"], LEAF, PINE, 120, [(.95, .80, .36), (.94, .56, .50), (.93, .93, .90)])


def banner(w, x, z):
    k = w.k
    y = w.t.height(x, z)
    k.add([(x - .32, y + 2.5, z), (x + .32, y + 2.5, z), (x + .32, y + 1.1, z + .05), (x, y + .8, z + .05), (x - .32, y + 1.1, z + .05)],
          [(0, 1, 2, 3, 4)], [(.86, .60, .24)] * 2 + [(.72, .44, .18)] * 3, [0, 0, .25, .35, .25])


def caldera(w):
    """Vila da Caldeira: terraços de basalto, rio de lava e o altar de obsidiana."""
    w.objective = (2, -19)
    ox, oz = w.objective
    t, k = w.begin(
        ground=ASH, relief=1.35, rim=2.9,
        paths=[([(-3, 33), (-3, 26), (-1, 18), (2, 10), (1, 3), (0, -4), (0, -9), (3, -13), (2, -19)], 3.2),
               ([(2, 8), (-7, 8), (-15, 10), (-22, 8)], 2.4),
               ([(1, -10), (-8, -12), (-17, -17)], 2.0)],
        rivers=[([(-70, -8), (-44, -5), (-30, -8), (-18, -3), (-8, -6), (0, -4), (9, -5), (18, -1), (32, -4)], 3.2)],
        lakes=[blob_lake(35, 0, 13, 40, w.seed)],
        pads=[(ox, oz, 5.0, .4), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.4, 0), (-17, 6, 7.2, .15), (-18, -18, 4.2, .3)])
    f = w.deck(-1.9, 1.9, -7.6, -.4, .12, "z")
    k.bridge(0, -7.6, -.4, 3.8, f, (.42, .38, .40))
    w.mark(0, -4, "stone_bridge")
    ob, ember = (.20, .18, .24), (1, .52, .18)
    w.tiles(ox, oz + .2, 9.6, 8.0, (.34, .31, .36), (.72, .30, .14), 1.3)
    for i in range(7):
        a = math.pi + i * math.pi / 6
        x, z = ox + math.cos(a) * 4.5, oz + math.sin(a) * 3.6
        h = 1.6 + 1.7 * math.sin((i + .5) / 7 * math.pi)
        y = t.height(x, z)
        k.tube([(x, y - .2, z), (x - math.cos(a) * .3, y + h * .7, z), (x - math.cos(a) * .7, y + h, z + .25)], [.62, .42, .04], ob, 5, mix3(ob, ember, .55), smooth=False)
        k.shade(x, z, .8, h * .4)
        k.shade(x, z, .7, .1)
        w.hit(x, z, .72, "ruin")
    w.pedestal = 1.8
    k.box(ox, t.height(ox, oz) - .1, oz, 1.8, .48, 1.8, ob, bevel=.16)
    w.mark(ox, oz, "obsidian_shrine")
    for sx in (-1, 1):
        lamp_bowl(w, ox + sx * 2.5, oz + 2.6, ember)
    # casas de pedra da vila
    for x, z, ww in ((-14, 5.2, 4.4), (-20.6, 4.6, 4.0)):
        k.house(x, z, ww, 3.4, 2.2, (.52, .45, .43), (.34, .22, .23), (.26, .21, .22), (1, .66, .26), 1.4)
        w.hit_rect(x, z, ww + .4, 3.8)
    w.mark(-17, 5, "village")
    # fonte termal no fim da trilha oeste
    for i in range(10):
        a = i * math.tau / 10
        if abs(a - .75) < .5:
            continue
        px, pz = -18 + math.cos(a) * 3.1, -18.4 + math.sin(a) * 2.4
        k.rock(px, pz, k.rng.uniform(.6, .95), (.40, .35, .38))
        w.hit(px, pz, .7, "rock")

    def spring(x, z, blend, mid, fine):
        d = np.hypot((x + 18) / 2.4, (z + 18.4) / 1.75) + (mid - .5) * .35
        blend((.78, .70, .50), smooth(1.22, 1.04, d))
        blend((.36, .72, .70), smooth(1.04, .92, d))
        blend((.62, .90, .82), smooth(.8, .2, d) * .7)
    w.decals.append(spring)
    w.mark(-18, -18.4, "hot_spring")
    # colunas de basalto
    r = k.rng
    def basalt(x, z, inside, i):
        for q in range(r.randint(4, 7)):
            a, d = q * 2.4, .42 * math.sqrt(q) * 1.15
            px, pz = x + math.cos(a) * d, z + math.sin(a) * d
            h = r.uniform(.5, 1.5) * (1.6 if not inside else 1) * (1.2 - d * .4)
            k.column(px, t.height(px, pz) - .2, pz, .42, .40, h + .2, (.33, .30, .34), 6)
            k.shade(px, pz, .5, h * .5)
        if inside:
            w.hit(x, z, 1.05, "rock")
    w.plinths((.40, .36, .40))
    w.scatter(46, basalt, 1.4, (-56, 40, -54, 52), (61, 8, .46), tall=1.6, gap=3.4)
    w.trees(60, ["dead"], (.26, .20, .21), [[(.3, .2, .2)]], 3.2, (.8, 1.35), (62, 9, .42), 3.4, solid=.4)
    w.trees(26, ["conifer"], (.28, .20, .19), [[(.36, .24, .20), (.46, .28, .20)], [(.34, .30, .22), (.42, .36, .24)]], 3.4, (.75, 1.05), (64, 9, .55), 4.4)
    w.rocks(48, (.32, .28, .32), None, (.4, 1.3))
    w.scatter(26, lambda x, z, i, q: k.crystal(x, t.height(x, z), z, r.uniform(.5, .95), [(.98, .46, .18), (.90, .30, .22)][q % 2]), .8, (-42, 24, -42, 42), gap=4)

    def cracks(x, z, blend, mid, fine):
        n = np.abs(noise(w.seed + 201, x, z, 5.2) - .5) + np.abs(noise(w.seed + 202, x, z, 1.6) - .5) * .25
        m = smooth(.035, .012, n) * smooth(.8, 2.4, w.t.path_dist(x, z)) * smooth(.42, .62, noise(w.seed + 203, x, z, 14))
        blend((.52, .18, .10), smooth(.09, .02, n) * (m > 0) * .5)
        blend((1.0, .56, .20), m)
    w.decals.append(cracks)
    w.finish = lambda: w.grass(520, (.78, .52, .30), s=.9, cluster=(71, 5, .55))


def mix3(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def observatory(w):
    """Observatório Esquecido: planalto frio, anel de pedra e a cúpula com o astrolábio."""
    w.objective = (0, -16)
    ox, oz = w.objective
    t, k = w.begin(
        ground=HIGH, relief=1.2, rim=2.9,
        paths=[([(-3, 33), (-3, 26), (-3, 15), (-3, 6), (0, -2), (0, -10), (0, -16)], 3.2),
               ([(-3, 13), (-12, 9), (-15, 0), (-12, -9), (-4, -14), (0, -16)], 2.3),
               ([(-3, 13), (7, 9), (11, 0), (9, -8), (3, -14), (0, -16)], 2.3)],
        lakes=[blob_lake(33, 4, 13, 30, w.seed)],
        pads=[(ox, oz, 6.6, .4), (*EXIT, 3.6, 0), (*SPAWN, 3.2, 0), (-3, 18, 3.4, 0), (-15, 0, 3.4, .2), (11, 0, 3.4, .2), (0, -2, 3.8, .1)])
    pale, blue = (.72, .72, .74), (.32, .42, .60)
    w.tiles(ox, oz, 13.2, 12.0, (.62, .63, .67), (.38, .42, .46), 1.3, True)
    w.tiles(0, -2, 7.4, 6.4, (.60, .61, .64), (.38, .42, .44), 1.1, True)

    def stars(x, z, blend, mid, fine):  # carta celeste incrustada no pátio
        d, a = np.hypot(x - ox, z - oz), np.arctan2(z - oz, x - ox)
        gold = (.88, .74, .42)
        for rr in (2.0, 3.6, 5.0):
            blend(gold, smooth(.09, .03, np.abs(d - rr)) * .85)
        blend(gold, smooth(.10, .03, np.abs(((a / math.tau * 12) % 1) - .5) * d * .52) * (d > 2.0) * (d < 3.6) * .7)
    w.decals.append(stars)
    # edifício da cúpula ao norte do pátio
    hx, hz = 0, oz - 8.2
    y = t.height(hx, hz) - .3
    k.column(hx, y, hz, 4.0, 3.9, .8, (.56, .57, .61), 18)
    k.column(hx, y + .7, hz, 3.4, 3.3, 2.5, pale, 18)
    for i in range(12):
        a = i * math.tau / 12
        k.column(hx + math.cos(a) * 3.5, y + .7, hz + math.sin(a) * 3.5, .2, .18, 2.4, mix3(pale, (1, 1, 1), .2), 6)
    k.column(hx, y + 3.1, hz, 3.9, 3.8, .35, (.62, .63, .67), 18)
    rows = 6
    for q in range(rows):  # cúpula em gomos com fenda
        a0, a1 = q / rows * math.pi / 2, (q + 1) / rows * math.pi / 2
        for i in range(18):
            b0, b1 = i * math.tau / 18, (i + 1) * math.tau / 18
            slit = i in (4, 13) and q < rows
            p = lambda b, a: (hx + math.cos(b) * math.cos(a) * 3.35, y + 3.4 + math.sin(a) * 3.0, hz + math.sin(b) * math.cos(a) * 3.35)
            c = (.16, .20, .32) if slit and i == 4 else mix3(blue, (1, 1, 1), .07 * (i % 2) + .05 * q)
            k.add([p(b0, a0), p(b1, a0), p(b1, a1), p(b0, a1)], [(0, 1, 2, 3)], c)
    k.tube([(hx + .3, y + 4.6, hz + 1.6), (hx + .7, y + 6.0, hz + 3.7)], [.42, .55], (.80, .66, .38), 10, smooth=False)
    k.box(hx, y + .7, hz + 3.35, 1.5, 1.95, .3, (.38, .29, .24))
    k.stairs(hx, hz + 3.9, y - .2, y + .7, 2.6, (.62, .63, .67), 3)
    w.hit(hx, hz, 4.0, "building")
    for q in range(5):
        k.shade(hx, hz, 3.8 - q * .35, q * 1.2)
    w.mark(hx, hz, "dome")
    # astrolábio e colunata
    w.pedestal = 1.7
    k.box(ox, t.height(ox, oz) - .1, oz, 1.7, .5, 1.7, (.56, .57, .62), bevel=.14)
    for i in range(10):
        a = i * math.tau / 10 + math.pi / 10
        if math.sin(a) > .55:
            continue
        x, z = ox + math.cos(a) * 6.3, oz + math.sin(a) * 5.4
        k.pillar(x, z, 2.7 if i % 3 else 1.4, .38, pale, None, i % 3 == 0)
        w.hit(x, z, .62, "ruin")
    w.mark(ox, oz, "astrolabe_plaza")
    for cx, cz in ((-15, 0), (11, 0)):
        armillary(w, cx, cz)
    w.plinths((.62, .63, .68))
    cool = [[(.32, .52, .46), (.40, .60, .50), (.54, .70, .56)], [(.46, .50, .64), (.55, .58, .70), (.68, .70, .80)]]
    vegetate(w, ["broad", "conifer"], cool, [[(.15, .34, .38), (.20, .41, .43)], [(.20, .38, .40), (.26, .46, .46)]], 130,
             [(.62, .70, .96), (.93, .94, .98), (.80, .66, .92)], (.44, .40, .42), (.85, 1.25), (.76, .88, .78), (.60, .70, .98))
    r = k.rng
    w.scatter(16, lambda x, z, i, q: k.crystal(x, t.height(x, z), z, r.uniform(.6, 1.05), (.50, .74, .96)), .8, (-40, 20, -40, 38), gap=5)


def armillary(w, x, z):
    k = w.k
    y = w.t.height(x, z)
    brass = (.82, .66, .36)
    k.box(x, y - .1, z, 1.5, .4, 1.5, (.60, .61, .66), bevel=.12)
    k.column(x, y + .28, z, .3, .2, .7, (.70, .70, .73), 8)
    c = np.array((x, y + 1.95, z))
    for rad, tilt, yaw in ((1.05, 1.3, .3), (.92, .4, 1.1), (.78, -.6, .2)):
        n = 18
        ring = k.rot(np.array([(math.cos(q * math.tau / n) * rad, 0, math.sin(q * math.tau / n) * rad) for q in range(n + 1)]), yaw, tilt) + c
        k.tube(list(ring), [.055] * (n + 1), brass, 5, cap=False)
    k.blob(*c, .3, .3, .3, (.62, .82, .98), 1, 0, light=.4)
    k.shade(x, z, 1.1, .3)
    k.shade(x, z, .9, 1.6, .6)
    w.hit(x, z, .85, "ruin")
    w.mark(x, z, "armillary")


from dungeons import echo, memorial, veil  # noqa: E402
from incursions import ember, horizon, tide, wind  # noqa: E402
import interiors  # noqa: E402

WORLDS = {"forest": forest, "canopy": canopy, "autumn": autumn, "coast": coast, "base": base, "caldera": caldera, "observatory": observatory, "memorial": memorial, "veil": veil, "echo": echo, "tide": tide, "ember": ember, "wind": wind, "horizon": horizon}
