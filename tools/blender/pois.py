"""Pontos de interação: amostras, baú e coletas ao lado das trilhas; serviços na porta dos prédios da base; capim alto."""
import math
import random
from collections import deque

SERVICES = {"research_lab": "lab", "field_clinic": "clinic", "supply_post": "supply", "training_yard": "training"}
# Coletas por habitat, na ordem em que são sorteadas.
NODES = {"forest": ["berry"] * 3 + ["herb"] * 2 + ["ore"], "coast": ["berry"] * 2 + ["ore"] * 2, "caldera": ["ore"] * 3 + ["herb"], "observatory": ["ore"] * 2 + ["herb"] * 2 + ["berry"],
         "memorial": ["herb"] * 2 + ["berry"] * 2 + ["ore"], "base": ["berry"] * 2}


class Walk:
    """Células de 1 m alcançáveis a pé desde a entrada. Portões contam como fechados."""

    def __init__(self, world, spawn, bounds):
        self.t, self.world, self.bounds = world.t, world, bounds
        solid = [(c["x"], c["z"], c["r"]) for c in world.colliders]
        solid += [(g["x"] + (0 if g.get("axis") else s), g["z"] + (s if g.get("axis") else 0), .6) for g in world.gates for i in range(7) for s in [g["w"] * (i / 6 - .5)]]
        self.solid = solid
        self.steps, queue = {spawn: 0}, deque([spawn])
        while queue:
            x, z = queue.popleft()
            for q in ((x + 1, z), (x - 1, z), (x, z + 1), (x, z - 1)):
                if q not in self.steps and self.clear(*q, .5):
                    self.steps[q] = self.steps[(x, z)] + 1
                    queue.append(q)

    def deck(self, x, z):
        return any(d["minX"] <= x <= d["maxX"] and d["minZ"] <= z <= d["maxZ"] for d in self.world.decks)

    def clear(self, x, z, pad):
        b = self.bounds
        inside = b[0] + 1 <= x <= b[1] - 1 and b[2] + 1 <= z <= b[3] - 1
        return inside and (self.t.height(x, z) >= -.3 or self.deck(x, z)) and all(math.hypot(x - c[0], z - c[1]) > c[2] + pad for c in self.solid)


def grass_zones(world, spawn, exit_, bounds):
    """Três manchas de capim alto perto das trilhas, sem cobrir entrada, saída ou objetivo."""
    if world.indoor or world.spec.get("services") or world.biome not in NODES:
        return []
    walk, pts = Walk(world, spawn, bounds), [p for path, _ in world.t.paths for p in path]
    rng = random.Random(world.seed * 13 + 5)
    cells = [c for c in walk.steps if walk.t.height(*c) > 0 and not walk.deck(*c) and 3.2 <= min(math.hypot(c[0] - p[0], c[1] - p[1]) for p in pts) <= 7
             and walk.clear(*c, 1.3) and all(math.hypot(c[0] - a[0], c[1] - a[1]) > r for a, r in ((exit_, 11), (spawn, 10), (world.objective, 10)))]
    rng.shuffle(cells)
    out = []
    for x, z in cells:
        if len(out) == 3:
            break
        if all(math.hypot(x - g["x"], z - g["z"]) > 14 for g in out):
            out.append({"id": f"grass-{len(out) + 1}", "x": x, "z": z, "r": round(rng.uniform(2.6, 3.4), 1)})
    return out


def place(world, spawn, exit_, bounds, grass=()):
    t, walk = world.t, Walk(world, spawn, bounds)
    steps, clear, deck = walk.steps, walk.clear, walk.deck
    rng = random.Random(world.seed * 7 + 1)
    if world.pois:
        # Mundo de incursão: os pontos são autorais. Todos precisam de chão em volta.
        for p in world.pois:
            assert any(walk.clear(p["x"] + dx, p["z"] + dz, .45) for dx in (-1.5, 0, 1.5) for dz in (-1.5, 0, 1.5)), p
        out = list(world.pois)
    elif world.spec.get("services"):
        out = []
        for m in world.landmarks:
            kind = SERVICES.get(m["kind"])
            if kind:
                door = (m["x"], m["z"] + 3.6)
                x, z = min(steps, key=lambda q: math.hypot(q[0] - door[0], q[1] - door[1]))
                room = next((r for r in world.rooms if r["id"] == kind), None)
                if not room:
                    out.append({"id": kind, "kind": kind, "x": x, "z": z})
                    continue
                # Porta na fachada, balcão lá dentro e a volta pelo mesmo lugar.
                south = room["z"] + room["d"] / 2
                out += [{"id": f"{kind}-in", "kind": "door", "x": x, "z": z, "to": {"x": room["x"], "z": south - 1.6}},
                        {"id": kind, "kind": kind, "x": room["x"], "z": room["z"] - room["d"] / 2 + 3.4},
                        {"id": f"{kind}-out", "kind": "door", "x": room["x"], "z": south - .7, "to": {"x": x, "z": z + 1.2}}]
    else:
        side = [p for pts, _ in t.paths[1:] for p in pts]
        far = [(exit_, 9), (world.objective, 6), (spawn, 9)]
        spots = []
        for (x, z), walked in steps.items():
            near = min(math.hypot(x - p[0], z - p[1]) for p in side)
            if 1.4 <= near <= 3.2 and not deck(x, z) and t.height(x, z) > -.05 and clear(x, z, 1.1) and all(math.hypot(x - c[0], z - c[1]) > r for c, r in far):
                spots.append((x, z, walked))
        rng.shuffle(spots)
        # O baú recompensa a rota mais longa; as amostras se espalham pelo resto.
        chosen = [max(spots, key=lambda s: s[2])]
        while len(chosen) < 4:
            chosen.append(max(spots, key=lambda s: min(math.hypot(s[0] - c[0], s[1] - c[1]) for c in chosen)))
        out = [{"id": "cache" if i == 0 else f"sample-{i}", "kind": "cache" if i == 0 else "sample", "x": x, "z": z} for i, (x, z, _) in enumerate(chosen)]
    if world.indoor or world.biome not in NODES:
        return out + lines(world, walk, out, rng)
    kinds = NODES[world.biome]
    pts = [p for path, _ in t.paths for p in path]
    taken = [(p["x"], p["z"]) for p in out] + [(g["x"], g["z"]) for g in grass]
    cells = [c for c in steps if not deck(*c) and t.height(*c) > -.05 and 1.5 <= min(math.hypot(c[0] - p[0], c[1] - p[1]) for p in pts) <= 6.5 and clear(*c, 1.0)
             and all(math.hypot(c[0] - a[0], c[1] - a[1]) > r for a, r in ((exit_, 5), (world.objective, 5), (spawn, 5)))]
    count = {}
    for kind in kinds:
        # Longe do que já existe, com um pouco de acaso para o mapa não parecer simétrico.
        x, z = max(cells, key=lambda s: min(9, min((math.hypot(s[0] - c[0], s[1] - c[1]) for c in taken), default=9)) + rng.random() * 4)
        taken.append((x, z))
        count[kind] = count.get(kind, 0) + 1
        out.append({"id": f"{kind}-{count[kind]}", "kind": kind, "x": x, "z": z})
    return out + lines(world, walk, out, rng)


def lines(world, walk, out, rng):
    """Pontos de pesca: chão firme com água funda a dois passos. Lava não conta."""
    if world.biome == "caldera":
        return []
    t, found = world.t, []
    cells = [c for c in walk.steps if any(t.height(c[0] + dx, c[1] + dz) < -.55 and not walk.deck(c[0] + dx, c[1] + dz) for dx, dz in ((2, 0), (-2, 0), (0, 2), (0, -2)))
             and all(math.hypot(c[0] - p["x"], c[1] - p["z"]) > 4 for p in out)]
    rng.shuffle(cells)
    for x, z in cells:
        if len(found) < 2 and all(math.hypot(x - f["x"], z - f["z"]) > 14 for f in found):
            dx, dz = min(((2, 0), (-2, 0), (0, 2), (0, -2)), key=lambda d: t.height(x + d[0], z + d[1]))
            found.append({"id": f"fishing-{len(found) + 1}", "kind": "fishing", "x": x, "z": z, "at": {"x": x + dx, "z": z + dz}})
    return found
