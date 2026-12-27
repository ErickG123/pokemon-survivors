"""Relevo, água e pintura do chão. Uma única função de altura alimenta malha, apoio, navegação e textura."""
import math

import numpy as np

HALF = 65.0          # a malha visual passa dos limites jogáveis: a câmera nunca vê o vazio
WATER_Y = -0.38
LEVEL0, LEVEL = -0.8, 0.04   # quantização do campo exportado (1 caractere ASCII por célula)
SUN = np.array([-0.45, 0.80, 0.42])


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(seed, x, z, scale):
    """Ruído de valor determinístico e independente da resolução."""
    x, z = np.asarray(x, float) / scale, np.asarray(z, float) / scale
    xi, zi = np.floor(x).astype(np.int64), np.floor(z).astype(np.int64)
    fx, fz = x - xi, z - zi
    fx, fz = fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)

    def h(a, b):
        n = (a * 374761393 + b * 668265263 + seed * 1442695040) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0
    return (h(xi, zi) * (1 - fx) + h(xi + 1, zi) * fx) * (1 - fz) + (h(xi, zi + 1) * (1 - fx) + h(xi + 1, zi + 1) * fx) * fz


def fbm(seed, x, z, scale, octaves=3):
    s, a, t = 0, .5, 0
    for o in range(octaves):
        s = s + a * noise(seed + o * 17, x, z, scale / 2 ** o)
        t += a
        a *= .5
    return s / t


def catmull(pts, step=.5):
    """Curva suave que passa por todos os pontos de controle."""
    p = [np.array(q, float) for q in pts]
    p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        n = max(2, int(np.linalg.norm(p[i + 1] - p[i]) / step))
        for k in range(n):
            t = k / n
            out.append(.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    out.append(p[-2])
    return np.array(out)


def dist_poly(x, z, pts):
    """Distância a uma polilinha (vetorizada, com recorte por caixa)."""
    x, z = np.asarray(x, float), np.asarray(z, float)
    best = np.full(x.shape, 1e3)
    for a, b in zip(pts[:-1], pts[1:]):
        d = b - a
        l2 = max(1e-9, float(d @ d))
        t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / l2, 0, 1)
        best = np.minimum(best, np.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t))
    return best


class Terrain:
    def __init__(self, seed, spec):
        self.seed, self.spec = seed, spec
        self.paths = [(catmull(p, .8), w) for p, w in spec["paths"]]
        self.rivers = [(catmull(p, 1.0), w) for p, w in spec.get("rivers", [])]
        self.pads = spec.get("pads", [])      # (x, z, raio, altura)
        self.lakes = spec.get("lakes", [])    # função(x, z) -> distância assinada, negativa dentro
        n = int(HALF * 2) + 1
        ax = np.linspace(-HALF, HALF, n)
        gx, gz = np.meshgrid(ax, ax)
        self.n, self.ax = n, ax
        h = self.raw(gx, gz)
        self.grid = np.round((h - LEVEL0) / LEVEL).clip(0, 260) * LEVEL + LEVEL0

    def path_dist(self, x, z):
        d = np.full(np.shape(x), 1e3)
        for pts, w in self.paths:
            d = np.minimum(d, dist_poly(x, z, pts) - w / 2)
        return d

    def water_dist(self, x, z):
        d = np.full(np.shape(x), 1e3)
        for pts, w in self.rivers:
            d = np.minimum(d, dist_poly(x, z, pts) - w / 2)
        for lake in self.lakes:
            d = np.minimum(d, lake(np.asarray(x, float), np.asarray(z, float)))
        return d

    def raw(self, x, z):
        s = self.spec
        amp = s.get("relief", .9)
        roll = np.maximum(0, fbm(self.seed, x, z, 15, 2) - .38) * 2.4 * amp
        pd = self.path_dist(x, z)
        h = roll * smooth(1.2, 6.5, pd) * s.get("inner", 1.0)
        out = np.maximum.reduce([-39 - x, -39 - z, z - 41, x - s.get("east", 60)])
        h = h + smooth(-3, 14, out) * s.get("rim", 2.6) * (.7 + .6 * noise(self.seed + 5, x, z, 9))
        for px, pz, r, ph in self.pads:
            t = 1 - smooth(r, r + 3.2, np.hypot(x - px, z - pz))
            h = h * (1 - t) + ph * t
        wd = self.water_dist(x, z) + (noise(self.seed + 9, x, z, 3.2) - .5) * 1.1
        t = 1 - smooth(-.4, 2.6, wd)
        h = h * (1 - t) + (-.74) * t
        return h

    def height(self, x, z):
        """Mesma interpolação triangular usada pelo núcleo em TypeScript."""
        gx, gz = min(max(x + HALF, 0), self.n - 1.001), min(max(z + HALF, 0), self.n - 1.001)
        i, j = int(gx), int(gz)
        u, v = gx - i, gz - j
        g = self.grid
        a, b, c, d = g[j, i], g[j, i + 1], g[j + 1, i + 1], g[j + 1, i]
        return float(a + (b - a) * u + (c - b) * v) if u >= v else float(a + (c - d) * u + (d - a) * v)

    def export_field(self, bounds):
        x0, x1, z0, z1 = [int(b) for b in bounds]
        o = int(HALF)
        rows = self.grid[z0 + o:z1 + o + 1, x0 + o:x1 + o + 1]
        lv = np.round((rows - LEVEL0) / LEVEL).astype(int)
        assert lv.min() >= 0 and lv.max() <= 91, (lv.min(), lv.max())
        return {"x": x0, "z": z0, "cols": x1 - x0 + 1, "rows": z1 - z0 + 1, "base": LEVEL0, "step": LEVEL,
                "water": -0.3, "data": "".join(chr(35 + v) for v in lv.ravel())}

    # -- pintura -------------------------------------------------------------
    def paint(self, size, casters, decals):
        s, seed = self.spec["ground"], self.seed
        ax = (np.arange(size) + .5) / size * 2 * HALF - HALF
        x, z = np.meshgrid(ax, ax)
        # altura bilinear a partir da malha exportada
        gi = np.clip(ax + HALF, 0, self.n - 1.001)
        i0 = gi.astype(int)
        fr = gi - i0
        fr = fr * fr * (3 - 2 * fr) * .35 + fr * .65
        g = self.grid
        rows = g[i0] * (1 - fr)[:, None] + g[i0 + 1] * fr[:, None]
        hm = rows[:, i0] * (1 - fr) + rows[:, i0 + 1] * fr
        col = np.zeros((size, size, 3), np.float32)

        def C(c):
            return np.array(c, np.float32)

        def blend(color, mask):
            m = np.clip(mask, 0, 1)[..., None].astype(np.float32)
            np.copyto(col, col * (1 - m) + C(color) * m)
        big = fbm(seed + 31, x, z, 13)
        mid = fbm(seed + 37, x, z, 3.4)
        fine = noise(seed + 41, x * 2.4, z, .55)
        stroke = noise(seed + 43, x + z * .35, z * .42, .34)
        warp = (noise(seed + 47, x, z, 1.7) - .5) * 1.0 + (fine - .5) * .5
        col[:] = C(s["base"])
        blend(s["dark"], smooth(.50, .72, big + (mid - .5) * .35))
        blend(s["light"], smooth(.44, .24, big + (mid - .5) * .4) * .85)
        blend(s["warm"], smooth(.60, .78, mid) * .5)
        col *= (1 + (stroke - .5) * s.get("stroke", .13) + (fine - .5) * .06)[..., None]
        # rocha nas encostas
        gy, gx = np.gradient(hm, 2 * HALF / size)
        slope = np.hypot(gx, gy)
        blend(s["cliff"], smooth(.42, .75, slope + (mid - .5) * .25))
        # trilhas: miolo claro, borda escura irregular e seixos
        pd = self.path_dist(x, z) + warp * .85
        blend(s["edge"], smooth(.75, .05, pd) * .85)
        blend(s["path"], smooth(.25, -.35, pd))
        inner = smooth(-.3, -1.1, pd + (mid - .5) * 1.5)
        blend(s["path_light"], inner * .65)
        peb = noise(seed + 53, x, z, .42) * smooth(.55, -.2, pd)
        blend(s["pebble"], smooth(.80, .88, peb) * .75)
        # margem úmida e leito
        blend(s["shore"], smooth(.06, -.16, hm + (mid - .5) * .16) * (self.water_dist(x, z) < 6))
        blend(s["wet"], smooth(-.2, -.36, hm))
        blend(s["bed"], smooth(-.42, -.7, hm))
        for fn in decals:
            fn(x, z, blend, mid, fine)
        # luz do relevo + sombras projetadas
        n = np.stack([-gx, np.ones_like(gx), -gy], -1)
        n /= np.linalg.norm(n, axis=-1, keepdims=True)
        sun = SUN / np.linalg.norm(SUN)
        lit = (n @ sun) / sun[1]
        shadow = np.zeros((size, size), np.float32)
        k = size / (2 * HALF)
        for cx, cz, r, h, p in casters:
            cx, cz = cx - SUN[0] / SUN[1] * h, cz - SUN[2] / SUN[1] * h
            px, pz, pr = (cx + HALF) * k, (cz + HALF) * k, r * k * 1.25
            x0, x1, y0, y1 = int(px - pr), int(px + pr) + 2, int(pz - pr), int(pz + pr) + 2
            if x1 < 1 or y1 < 1 or x0 >= size or y0 >= size:
                continue
            x0, y0 = max(0, x0), max(0, y0)
            sx, sy = np.arange(x0, min(size, x1)), np.arange(y0, min(size, y1))
            d = np.hypot((sx - px)[None], (sy - pz)[:, None]) / pr
            d = d + (fine[y0:y0 + len(sy), x0:x0 + len(sx)] - .5) * .22
            shadow[y0:y0 + len(sy), x0:x0 + len(sx)] = np.maximum(shadow[y0:y0 + len(sy), x0:x0 + len(sx)], smooth(1.0, .62, d) * p)
        lum = np.clip(.42 + .58 * lit, .55, 1.22)
        tint = C(s["shadow"])
        col *= lum[..., None]
        col *= (1 - shadow[..., None] * (1 - tint))
        self.pixels = np.clip(col, 0, 1)
        return self.pixels

    def sample(self, x, z):
        n = self.pixels.shape[0]
        i, j = int((x + HALF) / (2 * HALF) * n), int((z + HALF) / (2 * HALF) * n)
        return tuple(float(v) for v in self.pixels[min(max(j, 0), n - 1), min(max(i, 0), n - 1)])
