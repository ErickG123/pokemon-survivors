"""Kit de malhas autorais do Field Atlas.

Tudo é construído em coordenadas do jogo (x, y para cima, z para o sul) e fundido em
uma única malha por material. Cada vértice guarda cor e um peso de balanço (0 = raiz fixa).
"""
import math
import random

import numpy as np


def ico(level):
    t = (1 + math.sqrt(5)) / 2
    v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t),
         (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4),
         (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8),
         (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    v = [np.array(p, float) / np.linalg.norm(p) for p in v]
    for _ in range(level):
        cache, nf = {}, []

        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in cache:
                m = v[a] + v[b]
                v.append(m / np.linalg.norm(m))
                cache[k] = len(v) - 1
            return cache[k]
        for a, b, c in f:
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a)
            nf += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
        f = nf
    return np.array(v), f


ICO = [ico(0), ico(1), ico(2)]


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


class Kit:
    def __init__(self, seed, height):
        self.rng = random.Random(seed)
        self.height = height  # função altura(x, z) do terreno
        self.v, self.c, self.s, self.f, self.smooth = [], [], [], [], []
        self.n = 0
        self.casters = []  # (x, z, raio, altura da massa, força) para a sombra pintada

    # -- base ---------------------------------------------------------------
    def add(self, verts, faces, colors, sway=None, smooth=False):
        verts = np.asarray(verts, float)
        colors = np.asarray(colors, float)
        if colors.ndim == 1:
            colors = np.tile(colors, (len(verts), 1))
        self.v.append(verts)
        self.c.append(np.clip(colors, 0, 1))
        self.s.append(np.zeros(len(verts)) if sway is None else np.asarray(sway, float))
        self.f += [tuple(i + self.n for i in face) for face in faces]
        self.smooth += [smooth] * len(faces)
        self.n += len(verts)

    def jit(self, color, amount=0.05):
        k = 1 + self.rng.uniform(-amount, amount)
        w = self.rng.uniform(-amount, amount) * 0.4
        return (color[0] * k + w, color[1] * k, color[2] * k - w)

    def shade(self, x, z, r, h=0.5, power=1.0):
        self.casters.append((x, z, r, h, power))

    # -- primitivas ---------------------------------------------------------
    def box(self, x, y, z, w, h, d, color, yaw=0.0, bevel=0.08, tilt=0.0, roll=0.0, top=None):
        """Bloco com quinas superiores chanfradas; y é a base."""
        b = min(bevel, w * .3, d * .3, h * .45)
        a, e = w / 2, d / 2
        pts = [(-a, 0, -e), (a, 0, -e), (a, 0, e), (-a, 0, e),
               (-a, h - b, -e), (a, h - b, -e), (a, h - b, e), (-a, h - b, e),
               (-a + b, h, -e + b), (a - b, h, -e + b), (a - b, h, e - b), (-a + b, h, e - b)]
        faces = [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0),
                 (4, 8, 9, 5), (5, 9, 10, 6), (6, 10, 11, 7), (7, 11, 8, 4), (8, 11, 10, 9)]
        p = np.array(pts)
        p = self.rot(p, yaw, tilt, roll) + (x, y, z)
        col = self.jit(color)
        low = mix(col, (0, 0, 0), .22)
        cs = [low] * 4 + [col] * 4 + [top or mix(col, (1, 1, 1), .13)] * 4
        self.add(p, faces, cs)

    @staticmethod
    def rot(p, yaw=0.0, tilt=0.0, roll=0.0):
        if roll:
            c, s = math.cos(roll), math.sin(roll)
            p = np.stack([p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c, p[:, 2]], 1)
        if tilt:
            c, s = math.cos(tilt), math.sin(tilt)
            p = np.stack([p[:, 0], p[:, 1] * c - p[:, 2] * s, p[:, 1] * s + p[:, 2] * c], 1)
        if yaw:
            c, s = math.cos(yaw), math.sin(yaw)
            p = np.stack([p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c], 1)
        return p

    def tube(self, pts, radii, color, sides=7, tipcolor=None, smooth=True, sway=None, cap=True):
        """Tronco, galho ou coluna ao longo de pontos."""
        pts = [np.array(p, float) for p in pts]
        verts, cols, sw = [], [], []
        col = self.jit(color)
        for i, p in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
            d /= max(1e-6, np.linalg.norm(d))
            u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0))
            u /= np.linalg.norm(u)
            w = np.cross(d, u)
            t = i / max(1, len(pts) - 1)
            for k in range(sides):
                a = k * math.tau / sides
                verts.append(p + (u * math.cos(a) + w * math.sin(a)) * radii[i])
                cols.append(mix(mix(col, (0, 0, 0), .25 * (1 - t)), tipcolor or col, t))
                sw.append((sway or 0) * t)
        faces = []
        for i in range(len(pts) - 1):
            for k in range(sides):
                a, b = i * sides + k, i * sides + (k + 1) % sides
                faces.append((a, a + sides, b + sides, b))
        if cap:
            verts.append(pts[-1])
            cols.append(mix(tipcolor or col, (1, 1, 1), .1))
            sw.append(sway or 0)
            top = (len(pts) - 1) * sides
            faces += [(top + k, len(verts) - 1, top + (k + 1) % sides) for k in range(sides)]
        # orientação para fora
        self.add(verts, [tuple(reversed(q)) for q in faces], cols, sw, smooth)

    def column(self, x, y, z, r0, r1, h, color, sides=10, smooth=False):
        self.tube([(x, y, z), (x, y + h, z)], [r0, r1], color, sides, smooth=smooth)

    def blob(self, x, y, z, rx, ry, rz, color, level=1, noise=.14, sway=0.0, smooth=True,
             dark=.42, light=.16, yaw=0.0):
        base, faces = ICO[level]
        r = self.rng
        k = np.array([1 + r.uniform(-noise, noise) for _ in range(len(base))])[:, None]
        p = self.rot(base * k * (rx, ry, rz), yaw)
        t = (base[:, 1] + 1) / 2
        col = self.jit(color, .06)
        lo, hi = np.array(mix(col, (0.02, .05, .08), dark)), np.array(mix(col, (1, .97, .7), light))
        c = lo + (hi - lo) * (t ** .8)[:, None]
        self.add(p + (x, y, z), [tuple(f) for f in faces], c, np.full(len(p), sway), smooth)

    # -- vegetação ----------------------------------------------------------
    def leaves(self, x, y, z, rx, ry, n, color, size, sway):
        """Folhas soltas que quebram a silhueta lisa da copa."""
        r = self.rng
        v, f, c = [], [], []
        for _ in range(n):
            a, u = r.uniform(0, math.tau), r.uniform(-.45, .95)
            q = math.sqrt(1 - min(1, u * u))
            p = np.array((x + math.cos(a) * q * rx, y + u * ry, z + math.sin(a) * q * rx))
            out = np.array((math.cos(a) * q, u * .8 + .1, math.sin(a) * q))
            side = np.cross(out, (0, 1, 0))
            side = side / max(1e-6, np.linalg.norm(side))
            s = size * r.uniform(.7, 1.3)
            i = len(v)
            v += [p - side * s * .42, p + side * s * .42, p + out * s + (0, -s * .25, 0)]
            col = mix(self.jit(color, .1), (1, .97, .65), .10 + .2 * max(0, u))
            c += [mix(col, (0, 0, 0), .15), mix(col, (0, 0, 0), .15), col]
            f.append((i, i + 1, i + 2))
        self.add(v, f, c, [sway] * len(v), False)

    def broadleaf(self, x, z, s, trunk, tones, blobs=6, lean=0.0):
        r, y = self.rng, self.height(x, z) - .08
        h = 2.0 * s * r.uniform(.9, 1.15)
        bx = lean * h
        for k in range(4):  # raízes
            a = k * math.tau / 4 + r.uniform(-.4, .4)
            self.tube([(x + math.cos(a) * .72 * s, y, z + math.sin(a) * .72 * s),
                       (x + math.cos(a) * .2 * s, y + .42 * s, z + math.sin(a) * .2 * s)],
                      [.05 * s, .17 * s], trunk, 5, cap=False)
        self.tube([(x, y, z), (x + bx * .3, y + h * .5, z), (x + bx, y + h * 1.12, z)],
                  [.33 * s, .22 * s, .17 * s], trunk, 7)
        top = y + h * 1.42
        for k in range(blobs):
            a = k * math.tau / blobs + r.uniform(-.35, .35)
            d = r.uniform(.72, 1.0) * s
            q = r.uniform(.78, 1.08) * s
            by = top + r.uniform(-.25, .3) * s
            if k % 2 == 0:
                self.tube([(x + bx, y + h * .8, z), (x + bx + math.cos(a) * d * .8, by - .1, z + math.sin(a) * d * .8)],
                          [.11 * s, .05 * s], trunk, 5, cap=False)
            self.blob(x + bx + math.cos(a) * d, by, z + math.sin(a) * d, q, q * .82, q, tones[k % len(tones)], 1, .13, .55)
        self.blob(x + bx, top + .72 * s, z, 1.12 * s, .92 * s, 1.12 * s, tones[-1], 1, .12, .75, light=.26)
        self.leaves(x + bx, top + .12 * s, z, 1.72 * s, 1.3 * s, 84, tones[-1], .27 * s, .7)
        self.shade(x + bx * .5, z, 1.75 * s, h * .95)
        self.shade(x, z, .55 * s, .1, .8)

    def conifer(self, x, z, s, trunk, tones, tiers=5, slim=1.0):
        r, y = self.rng, self.height(x, z) - .08
        self.tube([(x, y, z), (x, y + 1.5 * s, z)], [.27 * s, .16 * s], trunk, 6, cap=False)
        total = 4.6 * s
        for t in range(tiers):
            q = t / tiers
            rad = (1.62 - 1.28 * q) * s * slim * r.uniform(.94, 1.06)
            y0 = y + (.72 + q * 3.05) * s
            hh = total * .34 * (1 - q * .28)
            n = 11
            off = r.uniform(0, math.tau)
            v, c, sw = [], [], []
            col = self.jit(tones[t % len(tones)], .05)
            for k in range(n * 2):
                a = off + k * math.pi / n
                rr = rad * (1.0 if k % 2 == 0 else .74) * r.uniform(.95, 1.05)
                v.append((x + math.cos(a) * rr, y0 - (.16 * s if k % 2 == 0 else -.03 * s), z + math.sin(a) * rr))
                c.append(mix(col, (.95, 1, .6), .13) if k % 2 == 0 else mix(col, (0, .03, .06), .3))
                sw.append(.12 + q * .5)
            v.append((x, y0 + hh, z))
            c.append(mix(col, (1, 1, .7), .10 + .10 * q))
            sw.append(.2 + q * .6)
            v.append((x, y0 + .12 * s, z))
            c.append(mix(col, (0, .02, .05), .62))
            sw.append(.1)
            m = n * 2
            f = [((k + 1) % m, k, m) for k in range(m)] + [(k, (k + 1) % m, m + 1) for k in range(m)]
            self.add(v, f, c, sw, False)
        self.shade(x, z, 1.35 * s, 1.5 * s)
        self.shade(x, z, .5 * s, .1, .8)

    def palm(self, x, z, s, trunk, tones, lean):
        r, y = self.rng, self.height(x, z) - .08
        ang = r.uniform(0, math.tau)
        lx, lz = math.cos(ang) * lean, math.sin(ang) * lean * .5
        pts = [(x + lx * (k / 5) ** 1.7 * s, y + k * .66 * s, z + lz * (k / 5) ** 1.7 * s) for k in range(6)]
        self.tube(pts, [.27 * s, .2 * s, .17 * s, .15 * s, .14 * s, .15 * s], trunk, 7)
        for k in range(1, 5):
            p = pts[k]
            self.column(p[0], p[1] - .05 * s, p[2], .23 * s, .17 * s, .1 * s, mix(trunk, (0, 0, 0), .2), 7)
        tx, ty, tz = pts[-1]
        for k in range(9):
            a = k * math.tau / 9 + r.uniform(-.2, .2)
            L, droop = r.uniform(1.7, 2.2) * s, r.uniform(.8, 1.25)
            v, c, sw = [], [], []
            col = self.jit(tones[k % len(tones)], .08)
            side = np.array((-math.sin(a), 0, math.cos(a)))
            for q in range(6):
                t = q / 5
                p = np.array((tx + math.cos(a) * L * t, ty + (.62 * t - droop * t * t * 1.35) * s, tz + math.sin(a) * L * t))
                w = (.09 + .36 * math.sin(math.pi * min(1, t * .92 + .08))) * s
                v += [p - side * w + (0, -.12 * s * (t > 0), 0), p + (0, .05 * s, 0), p + side * w + (0, -.12 * s * (t > 0), 0)]
                m = mix(col, (1, 1, .55), .22 * t)
                c += [mix(m, (0, .05, .05), .22), m, mix(m, (0, .05, .05), .1)]
                sw += [.3 + t * .8] * 3
            f = []
            for q in range(5):
                i = q * 3
                f += [(i, i + 1, i + 4, i + 3), (i + 1, i + 2, i + 5, i + 4)]
            self.add(v, f, c, sw, False)
        for k in range(3):
            a = k * 2.1
            self.blob(tx + math.cos(a) * .2 * s, ty - .12 * s, tz + math.sin(a) * .2 * s, .15 * s, .16 * s, .15 * s, (.45, .28, .14), 0, .05, .3)
        self.shade(tx, tz, 1.5 * s, 2.6 * s, .85)
        self.shade(x, z, .42 * s, .1, .8)

    def deadtree(self, x, z, s, trunk, ember=None):
        r, y = self.rng, self.height(x, z) - .08
        h = 2.6 * s
        self.tube([(x, y, z), (x + .15 * s, y + h * .5, z), (x - .1 * s, y + h, z + .1 * s)], [.34 * s, .2 * s, .06 * s], trunk, 6)
        for k in range(5):
            a = k * 2.4 + r.uniform(-.3, .3)
            b = y + h * r.uniform(.42, .85)
            e = r.uniform(.7, 1.2) * s
            tip = (x + math.cos(a) * e, b + r.uniform(.45, .85) * s, z + math.sin(a) * e)
            self.tube([(x + .08 * s, b, z), (x + math.cos(a) * e * .55, b + .18 * s, z + math.sin(a) * e * .55), tip],
                      [.11 * s, .07 * s, .02 * s], trunk, 5, tipcolor=ember)
        self.shade(x, z, .8 * s, 1.0 * s, .6)

    def bush(self, x, z, s, tones, berries=None):
        r, y = self.rng, self.height(x, z)
        for k in range(3):
            a = k * 2.1 + r.uniform(-.3, .3)
            self.blob(x + math.cos(a) * .34 * s, y + .25 * s, z + math.sin(a) * .3 * s, .46 * s, .4 * s, .44 * s, tones[k % len(tones)], 1, .14, .22)
        self.leaves(x, y + .3 * s, z, .72 * s, .45 * s, 26, tones[-1], .17 * s, .3)
        if berries:
            for k in range(5):
                a = r.uniform(0, math.tau)
                self.blob(x + math.cos(a) * .55 * s, y + r.uniform(.25, .6) * s, z + abs(math.sin(a)) * .55 * s, .08 * s, .08 * s, .08 * s, berries, 0, .02, .25, light=.4)
        self.shade(x, z, .75 * s, .25, .75)

    def fern(self, x, z, s, color):
        r, y = self.rng, self.height(x, z)
        v, f, c, sw = [], [], [], []
        for k in range(7):
            a = k * math.tau / 7 + r.uniform(-.2, .2)
            d = np.array((math.cos(a), 0, math.sin(a)))
            n = np.array((-math.sin(a), 0, math.cos(a)))
            o = np.array((x, y, z))
            i = len(v)
            v += [o + (0, .03, 0), o + d * .4 * s + n * .13 * s + (0, .36 * s, 0), o + d * .4 * s - n * .13 * s + (0, .36 * s, 0), o + d * .85 * s + (0, .16 * s, 0)]
            m = self.jit(color, .1)
            c += [mix(m, (0, 0, 0), .4), m, mix(m, (0, 0, 0), .12), mix(m, (1, 1, .6), .25)]
            sw += [0, .25, .25, .45]
            f += [(i, i + 2, i + 1), (i + 1, i + 2, i + 3)]
        self.add(v, f, c, sw, False)

    def tuft(self, x, z, s, color, tip, blades=4):
        r, y = self.rng, self.height(x, z) - .02
        v, f, c, sw = [], [], [], []
        for k in range(blades):
            a = r.uniform(0, math.tau)
            w, h = .055 * s, r.uniform(.28, .5) * s
            px, pz = x + r.uniform(-.16, .16) * s, z + r.uniform(-.12, .12) * s
            i = len(v)
            v += [(px - w, y, pz), (px + w, y, pz), (px + math.cos(a) * .16 * s, y + h, pz + math.sin(a) * .08 * s)]
            c += [color, color, mix(color, tip, r.uniform(.5, 1))]
            sw += [0, 0, .5]
            f.append((i, i + 1, i + 2))
        self.add(v, f, c, sw, False)

    def flower(self, x, z, s, petal, stem=(.25, .45, .18)):
        y = self.height(x, z)
        h = self.rng.uniform(.22, .4) * s
        self.add([(x - .02, y, z), (x + .02, y, z), (x, y + h, z)], [(0, 1, 2)], stem, [0, 0, .4])
        v, f = [(x, y + h + .03, z)], []
        for k in range(5):
            a = k * math.tau / 5
            v += [(x + math.cos(a - .35) * .1 * s, y + h + .05 * s, z + math.sin(a - .35) * .1 * s), (x + math.cos(a + .35) * .1 * s, y + h + .05 * s, z + math.sin(a + .35) * .1 * s)]
            f.append((0, 2 + k * 2, 1 + k * 2))
        p = self.jit(petal, .08)
        self.add(v, f, [mix(p, (1, .85, .3), .75)] + [p] * 10, [.4] * 11)

    def mushroom(self, x, z, s, cap):
        y = self.height(x, z)
        self.column(x, y, z, .08 * s, .06 * s, .24 * s, (.86, .80, .66), 6, True)
        v, c = [], []
        for ring, (rr, yy) in enumerate([(.24, .2), (.19, .33), (.0, .4)]):
            for k in range(8):
                a = k * math.tau / 8
                v.append((x + math.cos(a) * rr * s, y + yy * s, z + math.sin(a) * rr * s))
                c.append(mix(cap, (1, 1, .9), .18 * ring))
        f = [(r * 8 + k, r * 8 + 8 + k, r * 8 + 8 + (k + 1) % 8, r * 8 + (k + 1) % 8) for r in range(2) for k in range(8)]
        self.add(v, f, c, smooth=True)
        self.shade(x, z, .22 * s, .1, .6)

    def rock(self, x, z, s, color, moss=None, flat=1.0):
        r, y = self.rng, self.height(x, z)
        self.blob(x, y + .24 * s * flat, z, .95 * s, .66 * s * flat, .8 * s, color, 1, .2, smooth=False, dark=.35, light=.2, yaw=r.uniform(0, 3))
        if s > .6:
            a = r.uniform(0, math.tau)
            self.blob(x + math.cos(a) * .85 * s, y + .1 * s, z + math.sin(a) * .7 * s, .42 * s, .32 * s, .38 * s, color, 0, .2, smooth=False, dark=.35)
        if moss:
            self.blob(x - .08 * s, y + (.24 + .52 * flat) * s * .86, z - .05 * s, .62 * s, .16 * s, .5 * s, moss, 1, .16, smooth=True, dark=.2)
        self.shade(x, z, .95 * s, .35 * s, .95)

    def log(self, x, z, length, r, yaw, color, moss=None):
        y = self.height(x, z) + r * .75
        d = np.array((math.cos(yaw), 0, math.sin(yaw))) * length / 2
        p = np.array((x, y, z))
        self.tube([p - d, p, p + d], [r, r * .95, r * .86], color, 8, smooth=True)
        for sgn, rr in ((-1, r), (1, r * .86)):
            self.tube([p + d * sgn * 1.0, p + d * sgn * 1.02], [rr * .96, rr * .7], (.72, .55, .34), 8, smooth=False)
        if moss:
            for k in (-.5, .1, .55):
                self.blob(x + d[0] * k, y + r * .8, z + d[2] * k, .4, .12, .26, moss, 0, .1, dark=.15)
        for k in (-.6, 0, .6):
            self.shade(x + d[0] * k, z + d[2] * k, r * 1.5, r, .9)

    def crystal(self, x, y, z, s, color, n=3):
        r = self.rng
        for k in range(n):
            a, h = r.uniform(0, math.tau), s * r.uniform(.6, 1.2)
            d = .18 * s * (k > 0)
            px, pz = x + math.cos(a) * d, z + math.sin(a) * d
            t = (math.cos(a) * .3 * (k > 0), math.sin(a) * .3 * (k > 0))
            self.tube([(px, y, pz), (px + t[0] * h * .7, y + h * .75, pz + t[1] * h * .7), (px + t[0] * h, y + h, pz + t[1] * h)],
                      [.14 * s, .17 * s, .01], color, 5, mix(color, (1, 1, 1), .5), smooth=False)

    # -- arquitetura --------------------------------------------------------
    def pillar(self, x, z, h, r, color, moss=None, broken=False, y=None):
        y = self.height(x, z) if y is None else y
        self.box(x, y - .15, z, r * 3, .38, r * 3, color, bevel=.1)
        self.column(x, y + .2, z, r * 1.15, r * 1.02, .18, color, 10)
        n = max(2, int(h / .75))
        yy = y + .36
        for k in range(n):  # tambores empilhados com juntas
            hh = h / n
            off = self.rng.uniform(-.05, .05)
            self.column(x + off, yy, z + off, r * (1 - .1 * k / n), r * (.98 - .1 * k / n), hh - .05, mix(color, (0, 0, 0), .05 * (k % 2)), 10)
            yy += hh
        if broken:
            self.blob(x, yy, z, r * .85, .22, r * .85, color, 0, .25, smooth=False)
            a = self.rng.uniform(0, 6)
            self.log(x + math.cos(a) * 1.5, z + math.sin(a) * 1.3, .9, r * .85, a + 1.3, color)
        else:
            self.box(x, yy, z, r * 2.7, .3, r * 2.7, color)
        if moss:
            self.blob(x + r * .4, y + .3, z + r * .9, r * .8, .2, r * .45, moss, 0, .2)
            self.blob(x, yy + (.05 if broken else .3), z, r * 1.1, .1, r * .9, moss, 0, .2)
        self.shade(x, z, r * 1.6, .1, 1)
        for k in range(3):
            self.shade(x, z, r * 1.2, h * (k + 1) / 3.4, .8)

    def arch(self, x, z, y, span, rise, depth, color, moss=None, missing=()):
        """Arco de aduelas; índices em missing viram blocos caídos."""
        n = 9
        for k in range(n):
            a = math.pi * (k + .5) / n
            px, py = x + math.cos(a) * span / 2, y + math.sin(a) * rise
            if k in missing:
                self.box(x + math.cos(a) * span * .75, self.height(px, z + 1.5) - .1, z + self.rng.uniform(1, 2.1), .7, .55, depth * .8, color, yaw=self.rng.uniform(0, 3), roll=.2)
                continue
            self._voussoir(x, y, z, a, math.pi / n, span / 2, rise, .62, depth * (1.15 if k == n // 2 else 1), mix(color, (1, 1, 1), .07 * (k % 2)))
            if moss and k in (2, 5, 6):
                self.blob(px, y + math.sin(a) * (rise + .55), z + .1, .5, .12, depth * .45, moss, 0, .2)

    def _voussoir(self, x, y, z, a, da, rx, ry, thick, depth, color):
        g = da * .46
        pts = []
        for zz in (-depth / 2, depth / 2):
            for ang, t in ((a - g, 0), (a + g, 0), (a + g, thick), (a - g, thick)):
                pts.append((x + math.cos(ang) * (rx + t), y + math.sin(ang) * (ry + t), z + zz))
        col = self.jit(color)
        self.add(pts, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
                 [mix(col, (0, 0, 0), .2)] * 2 + [mix(col, (1, 1, 1), .08)] * 2 + [mix(col, (0, 0, 0), .12)] * 2 + [mix(col, (1, 1, 1), .12)] * 2)

    def stairs(self, x, z, y0, y1, w, color, n=3, dirz=1):
        for k in range(n):
            h = y0 + (y1 - y0) * (n - k) / n
            self.box(x, y0 - .3, z + dirz * (.2 + k * .38), w - k * -.12, h - y0 + .3, .44, color, bevel=.05)

    def gable(self, x, y, z, w, d, h, color, yaw=0.0, over=.4, rows=5, trim=None):
        """Telhado de duas águas com fiadas; cumeeira no eixo x local."""
        W = w / 2 + over
        for side in (-1, 1):
            for k in range(rows):
                t0, t1 = k / rows, (k + 1) / rows
                D = d / 2 + over
                z0, z1 = side * D * (1 - t0), side * D * (1 - t1)
                y0, y1 = h * t0, h * t1
                lift = .1
                pts = np.array([(-W, y0 + lift, z0), (W, y0 + lift, z0), (W, y1 + lift * .3, z1), (-W, y1 + lift * .3, z1),
                                (-W, y0 - .06, z0), (W, y0 - .06, z0)])
                col = self.jit(mix(color, (1, 1, 1), .05 * (k % 2) + .1 * t0), .04)
                f = [(0, 1, 2, 3), (4, 5, 1, 0)] if side > 0 else [(3, 2, 1, 0), (0, 1, 5, 4)]
                self.add(self.rot(pts, yaw) + (x, y, z), f, [mix(col, (0, 0, 0), .06)] * 2 + [col] * 2 + [mix(col, (0, 0, 0), .4)] * 2)
        for sx in (-1, 1):  # empenas
            e = w / 2
            pts = np.array([(sx * e, 0, d / 2), (sx * e, 0, -d / 2), (sx * e, h * .92, 0)])
            self.add(self.rot(pts, yaw) + (x, y, z), [(0, 1, 2) if sx > 0 else (2, 1, 0)], trim or color)
        ridge = np.array([(0, h + .02, 0)])
        p = self.rot(ridge, yaw)[0]
        self.box(x + p[0], y + p[1], z + p[2], W * 2 + .1, .2, .3, mix(color, (0, 0, 0), .18), yaw=yaw)

    def house(self, x, z, w, d, h, wall, roof, frame, glow, roofh=1.7, door=0.0, sign=None, chimney=True):
        """Casa térrea com fundação, enxaimel, janelas e porta voltadas para o sul."""
        y = self.height(x, z)
        stone = (.47, .47, .45)
        self.box(x, y - .4, z, w + .5, .72, d + .5, stone)
        self.box(x, y + .3, z, w, h, d, wall, bevel=.02)
        for sx in (-1, 1):
            for sz in (-1, 1):
                self.box(x + sx * w / 2, y + .3, z + sz * d / 2, .24, h, .24, frame, bevel=.04)
        for yy in (.3, h * .98):
            self.box(x, y + yy, z + d / 2 + .02, w, .18, .16, frame, bevel=.03)
            for sx in (-1, 1):
                self.box(x + sx * (w / 2 + .02), y + yy, z, .16, .18, d, frame, bevel=.03)
        self.gable(x, y + .3 + h, z, w, d, roofh, roof, trim=mix(wall, (0, 0, 0), .12))
        f = z + d / 2
        self.box(x + door, y + .3, f + .06, 1.05, 1.6, .16, mix(frame, (0, 0, 0), .15), bevel=.05)
        self.box(x + door, y + .34, f + .12, .8, 1.42, .1, mix(frame, (.6, .35, .15), .5), bevel=.05)
        self.box(x + door + .25, y + 1.0, f + .2, .09, .09, .07, (.95, .78, .35))
        self.box(x + door, y - .05, f + .55, 1.4, .24, .7, stone)
        for wx in (-w * .32, w * .32):
            if abs(wx - door) < 1.0:
                continue
            self.box(x + wx, y + .95, f + .05, .92, .92, .14, frame, bevel=.04)
            self.box(x + wx, y + 1.03, f + .1, .74, .76, .1, glow, bevel=.01, top=glow)
            self.box(x + wx, y + 1.03, f + .13, .07, .76, .1, frame, bevel=.01)
            self.box(x + wx, y + 1.36, f + .13, .74, .07, .1, frame, bevel=.01)
            self.box(x + wx, y + .78, f + .22, 1.0, .2, .3, mix(frame, (0, 0, 0), .2))
            for k in range(4):
                self.blob(x + wx - .36 + k * .24, y + 1.0, f + .24, .13, .12, .12, [(.9, .42, .38), (.96, .8, .4)][k % 2], 0, .1, .1)
        if chimney:
            self.box(x + w * .28, y + h + .7, z - d * .15, .55, roofh + .3, .55, stone)
            self.box(x + w * .28, y + h + roofh + .95, z - d * .15, .7, .16, .7, mix(stone, (0, 0, 0), .2))
        if sign:
            self.box(x + door, y + 2.2, f + .3, 1.15, .62, .12, mix(frame, (.7, .5, .25), .45))
            self.blob(x + door, y + 2.5, f + .4, .22, .22, .06, sign, 1, .02, dark=.1)
        for k in range(5):
            for q in (-.3, 0, .3):
                self.shade(x + (k - 2) * w / 5, z + q * d, d * .3, h * .75, .9)

    def lamp(self, x, z, glow=(1, .85, .5), wood=(.33, .23, .16)):
        y = self.height(x, z)
        self.box(x, y - .1, z, .42, .3, .42, (.45, .45, .43))
        self.box(x, y + .15, z, .14, 1.75, .14, wood, bevel=.03)
        self.box(x + .22, y + 1.78, z, .62, .1, .1, wood)
        self.box(x + .42, y + 1.32, z, .26, .36, .26, glow, top=glow, bevel=.03)
        self.box(x + .42, y + 1.66, z, .36, .1, .36, wood)
        self.shade(x, z, .3, .1, .8)

    def fence(self, x0, z0, x1, z1, color, h=.75):
        L = math.hypot(x1 - x0, z1 - z0)
        n = max(1, round(L / 1.35))
        yaw = -math.atan2(z1 - z0, x1 - x0)
        for k in range(n + 1):
            t = k / n
            x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
            self.box(x, self.height(x, z) - .1, z, .17, h + .12, .17, color, yaw)
            self.shade(x, z, .2, .1, .5)
            if k < n:
                mx, mz = x + (x1 - x0) / n / 2, z + (z1 - z0) / n / 2
                for yy in (.32, .6):
                    self.box(mx, self.height(mx, mz) + yy * h / .75, mz, L / n, .11, .08, mix(color, (1, 1, 1), .06), yaw, bevel=.02)

    def bridge(self, x, z0, z1, w, deck, wood, rail=True, axis="z", arch=.0):
        """Ponte: pranchas acompanham deck(t); a mesma função alimenta o apoio do núcleo."""
        n = int((z1 - z0) / .36)
        L = z1 - z0
        for k in range(n):
            t = (k + .5) / n
            c = z0 + L * t
            y = deck(t)
            ww = w + self.rng.uniform(-.12, .12)
            col = self.jit(wood, .09)
            if axis == "z":
                self.box(x, y - .13, c, ww, .13, L / n * .9, col, bevel=.03)
            else:
                self.box(c, y - .13, x, L / n * .9, .13, ww, col, bevel=.03)
        for sx in (-1, 1):
            m = max(3, int(L / 1.7))
            for k in range(m + 1):
                t = k / m
                c, y = z0 + L * t, deck(t)
                p = (x + sx * w / 2, c) if axis == "z" else (c, x + sx * w / 2)
                self.box(p[0], y - 1.1, p[1], .24, 1.1 + (.85 if rail else .2), .24, mix(wood, (0, 0, 0), .28))
                if rail and k < m:
                    t2 = (k + 1) / m
                    c2, y2 = z0 + L * t2, deck(t2)
                    a = (x + sx * w / 2, y + .72, c) if axis == "z" else (c, y + .72, x + sx * w / 2)
                    b = (x + sx * w / 2, y2 + .72, c2) if axis == "z" else (c2, y2 + .72, x + sx * w / 2)
                    self.tube([a, b], [.07, .07], mix(wood, (0, 0, 0), .1), 5)
