"""Pontos de interação: amostras e baú ao lado das trilhas secundárias; serviços na porta dos prédios da base."""
import math
import random
from collections import deque

SERVICES = {"research_lab": "lab", "field_clinic": "clinic", "supply_post": "supply", "training_yard": "training"}


def place(world, spawn, exit_, bounds):
    t, water = world.t, -.3

    def deck(x, z):
        return any(d["minX"] <= x <= d["maxX"] and d["minZ"] <= z <= d["maxZ"] for d in world.decks)

    def clear(x, z, pad):
        inside = bounds[0] + 1 <= x <= bounds[1] - 1 and bounds[2] + 1 <= z <= bounds[3] - 1
        return inside and (t.height(x, z) >= water or deck(x, z)) and all(math.hypot(x - c["x"], z - c["z"]) > c["r"] + pad for c in world.colliders)
    # Células alcançáveis a pé a partir da entrada, com a distância percorrida.
    steps, queue = {spawn: 0}, deque([spawn])
    while queue:
        x, z = queue.popleft()
        for q in ((x + 1, z), (x - 1, z), (x, z + 1), (x, z - 1)):
            if q not in steps and clear(*q, .5):
                steps[q] = steps[(x, z)] + 1
                queue.append(q)
    if world.spec.get("services"):
        out = []
        for m in world.landmarks:
            kind = SERVICES.get(m["kind"])
            if kind:
                door = (m["x"], m["z"] + 3.6)
                x, z = min(steps, key=lambda q: math.hypot(q[0] - door[0], q[1] - door[1]))
                out.append({"id": kind, "kind": kind, "x": x, "z": z})
        return out
    side = [p for pts, _ in t.paths[1:] for p in pts]
    far = [(exit_, 9), (world.objective, 6), (spawn, 9)]
    spots = []
    for (x, z), walked in steps.items():
        near = min(math.hypot(x - p[0], z - p[1]) for p in side)
        if 1.4 <= near <= 3.2 and not deck(x, z) and t.height(x, z) > -.05 and clear(x, z, 1.1) and all(math.hypot(x - c[0], z - c[1]) > r for c, r in far):
            spots.append((x, z, walked))
    rng = random.Random(world.seed * 7 + 1)
    rng.shuffle(spots)
    # O baú recompensa a rota mais longa; as amostras se espalham pelo resto.
    chosen = [max(spots, key=lambda s: s[2])]
    while len(chosen) < 4:
        chosen.append(max(spots, key=lambda s: min(math.hypot(s[0] - c[0], s[1] - c[1]) for c in chosen)))
    return [{"id": "cache" if i == 0 else f"sample-{i}", "kind": "cache" if i == 0 else "sample", "x": x, "z": z} for i, (x, z, _) in enumerate(chosen)]
