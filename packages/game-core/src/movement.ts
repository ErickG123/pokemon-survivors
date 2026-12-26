import { distance, type Point, type World } from "./types";

export function walkable(w: World, p: Point, r = 0.45) {
  const [a, b, c, d] = w.bounds;
  return (
    Number.isFinite(p.x) &&
    Number.isFinite(p.z) &&
    p.x >= a + r &&
    p.x <= b - r &&
    p.z >= c + r &&
    p.z <= d - r &&
    !w.colliders.some((o) => distance(o, p) < o.r + r)
  );
}

export function moveActor(w: World, a: Point, v: Point, dt: number, r = 0.45) {
  const n = Math.max(1, Math.ceil((Math.hypot(v.x, v.z) * dt) / 0.2));
  for (let i = 0; i < n; i++) {
    const x = { x: a.x + (v.x * dt) / n, z: a.z };
    if (walkable(w, x, r)) a.x = x.x;
    const z = { x: a.x, z: a.z + (v.z * dt) / n };
    if (walkable(w, z, r)) a.z = z.z;
  }
}

export function route(w: World, start: Point, end: Point): Point[] {
  const size = 2,
    key = (x: number, z: number) => x + "," + z;
  const sx = Math.round(start.x / size),
    sz = Math.round(start.z / size),
    ex = Math.round(end.x / size),
    ez = Math.round(end.z / size);
  const q = [{ x: sx, z: sz }],
    prev = new Map<string, string>();
  prev.set(key(sx, sz), "");
  for (let i = 0; i < q.length && i < 2500; i++) {
    const p = q[i];
    if (p.x === ex && p.z === ez) {
      let k = key(p.x, p.z);
      const out: Point[] = [];
      while (k) {
        const [x, z] = k.split(",").map(Number);
        out.unshift({ x: x * size, z: z * size });
        k = prev.get(k) || "";
      }
      return out;
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = p.x + dx,
        z = p.z + dz,
        k = key(x, z);
      if (!prev.has(k) && walkable(w, { x: x * size, z: z * size })) {
        prev.set(k, key(p.x, p.z));
        q.push({ x, z });
      }
    }
  }
  return [];
}
