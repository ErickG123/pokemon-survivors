import { submerged } from "./grounding";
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
    !w.colliders.some((o) => distance(o, p) < o.r + r) &&
    !submerged(w, p, r)
  );
}

/** Ponto livre mais próximo: objetivos podem ser sólidos, e quem chega ou nasce ali precisa de chão. */
export function openSpot(w: World, p: Point, r = 0.45): Point {
  if (walkable(w, p, r)) return p;
  for (let d = 0.25; d <= 4; d += 0.25)
    for (let i = 0; i < 16; i++) {
      // Começa pelo sul, de onde as trilhas chegam.
      const a = Math.PI / 2 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8,
        at = { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d };
      if (walkable(w, at, r)) return at;
    }
  return p;
}

/** Contorna obstáculos redondos em vez de grudar neles. Contra parede reta não há ângulo livre, e o ator para. */
function slide(w: World, a: Point, v: Point, step: number, r: number) {
  const heading = Math.atan2(v.z, v.x);
  let best: { at: Point; room: number } | undefined;
  for (const turn of [0.45, -0.45, 0.9, -0.9, 1.3, -1.3]) {
    const c = Math.cos(heading + turn),
      s = Math.sin(heading + turn),
      at = { x: a.x + c * step, z: a.z + s * step };
    if (!walkable(w, at, r)) continue;
    // Só vale se logo adiante o caminho original reabre: é uma quina, não uma parede.
    let room = 0;
    for (let k = 1; k <= 12 && !room; k++) {
      const side = { x: a.x + c * k * 0.15, z: a.z + s * k * 0.15 };
      if (!walkable(w, side, r)) break;
      if (walkable(w, { x: side.x + Math.cos(heading) * 0.35, z: side.z + Math.sin(heading) * 0.35 }, r)) room = 1 / (k + Math.abs(turn));
    }
    if (room && (!best || room > best.room)) best = { at, room };
  }
  if (best) Object.assign(a, { x: best.at.x, z: best.at.z });
}

export function moveActor(w: World, a: Point, v: Point, dt: number, r = 0.45) {
  const reach = Math.hypot(v.x, v.z) * dt;
  if (!reach) return;
  const n = Math.max(1, Math.ceil(reach / 0.2));
  for (let i = 0; i < n; i++) {
    const from = { x: a.x, z: a.z };
    const x = { x: a.x + (v.x * dt) / n, z: a.z };
    if (walkable(w, x, r)) a.x = x.x;
    const z = { x: a.x, z: a.z + (v.z * dt) / n };
    if (walkable(w, z, r)) a.z = z.z;
    if (distance(a, from) < (reach / n) * 0.3) slide(w, a, v, reach / n, r);
  }
}

/** Há passagem livre em linha reta? Amostra a cada 0,4 m. */
export function clearLine(w: World, a: Point, b: Point, r = 0.45) {
  const n = Math.ceil(distance(a, b) / 0.4);
  for (let i = 1; i <= n; i++)
    if (
      !walkable(w, { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, r)
    )
      return false;
  return true;
}

export function route(w: World, start: Point, goal: Point): Point[] {
  // Destino sólido (a relíquia): basta uma célula de onde dê para interagir.
  const end = openSpot(w, goal),
    near = walkable(w, goal) ? 0 : 3.05;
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
    if ((p.x === ex && p.z === ez) || distance({ x: p.x * size, z: p.z * size }, goal) < near) {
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

const fields = new WeakMap<World, Map<string, Map<string, number>>>();
/** Distância a pé de cada metro do mapa até o destino; calculada uma vez por mundo e destino. */
function distanceField(w: World, to: Point) {
  const byGoal = fields.get(w) || new Map<string, Map<string, number>>();
  fields.set(w, byGoal);
  const id = to.x + "," + to.z,
    known = byGoal.get(id);
  if (known) return known;
  const field = new Map<string, number>(),
    queue: Point[] = [];
  for (let x = Math.floor(to.x) - 1; x <= to.x + 2; x++)
    for (let z = Math.floor(to.z) - 1; z <= to.z + 2; z++)
      if (walkable(w, { x, z }) && clearLine(w, { x, z }, to)) {
        field.set(x + "," + z, 1);
        queue.push({ x, z });
      }
  for (const p of queue) {
    const d = field.get(p.x + "," + p.z)! + 1;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = { x: p.x + dx, z: p.z + dz },
        k = q.x + "," + q.z;
      if (field.has(k) || !walkable(w, q) || !clearLine(w, p, q)) continue;
      field.set(k, d);
      queue.push(q);
    }
  }
  byGoal.set(id, field);
  return field;
}

/** Próximo ponto visível em linha reta no caminho até o destino (respeita sólidos, água e pontes). */
export function nextWaypoint(w: World, from: Point, goal: Point): Point {
  const to = openSpot(w, goal);
  if (clearLine(w, from, to)) return to;
  const field = distanceField(w, to);
  let best: Point | undefined,
    cost = Infinity;
  for (let x = Math.ceil(from.x - 5); x <= from.x + 5; x++)
    for (let z = Math.ceil(from.z - 5); z <= from.z + 5; z++) {
      const d = field.get(x + "," + z);
      if (d === undefined || d >= cost) continue;
      const p = { x, z };
      if (distance(p, from) < 0.7 || !clearLine(w, from, p)) continue;
      best = p;
      cost = d;
    }
  return best || to;
}
