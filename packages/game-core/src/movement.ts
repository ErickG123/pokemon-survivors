import { submerged } from "./grounding";
import { distance, type Point, type World } from "./types";

/** Sólidos por quadrado de 2 m, guardados pela própria lista: abrir um portão troca a lista e refaz o índice. */
const CELL = 2,
  REACH = 0.6;
type Index = { size: number; cells: Map<number, World["colliders"]> };
const indexes = new WeakMap<World["colliders"], Index>();
const cellOf = (i: number, j: number) => (i + 512) * 1024 + j + 512;
const NONE: World["colliders"] = [];
function around(list: World["colliders"], p: Point) {
  let index = indexes.get(list);
  if (!index || index.size !== list.length) {
    index = { size: list.length, cells: new Map() };
    for (const c of list)
      for (let i = Math.floor((c.x - c.r - REACH) / CELL); i <= Math.floor((c.x + c.r + REACH) / CELL); i++)
        for (let j = Math.floor((c.z - c.r - REACH) / CELL); j <= Math.floor((c.z + c.r + REACH) / CELL); j++) {
          const at = index.cells.get(cellOf(i, j));
          if (at) at.push(c);
          else index.cells.set(cellOf(i, j), [c]);
        }
    indexes.set(list, index);
  }
  return index.cells.get(cellOf(Math.floor(p.x / CELL), Math.floor(p.z / CELL))) || NONE;
}

export function walkable(w: World, p: Point, r = 0.45) {
  const [a, b, c, d] = w.bounds;
  return (
    Number.isFinite(p.x) &&
    Number.isFinite(p.z) &&
    p.x >= a + r &&
    p.x <= b - r &&
    p.z >= c + r &&
    p.z <= d - r &&
    !(r <= REACH ? around(w.colliders, p) : w.colliders).some((o) => distance(o, p) < o.r + r) &&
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

/** Sólidos altos o bastante para barrar visão e projétil. A base da relíquia e cercas baixas não barram. */
export const blocks = (c: World["colliders"][number]) => c.r >= 0.5 && c.kind !== "relic" && c.kind !== "low";

/** Linha de visão entre dois pontos; o sólido em que um deles encosta não conta. */
export function sees(w: World, a: Point, b: Point) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    len = dx * dx + dz * dz;
  if (!len) return true;
  return !w.colliders.some((c) => {
    if (!blocks(c)) return false;
    const t = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.z - a.z) * dz) / len));
    return t > 0 && t < 1 && Math.hypot(a.x + dx * t - c.x, a.z + dz * t - c.z) < c.r * 0.8;
  });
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

/** Grade de 1 m com o chão livre de cada mundo; calculada uma vez. */
const grids = new WeakMap<World, { cols: number; rows: number; free: Uint8Array; flows: Map<number, Int16Array> }>();
function gridOf(w: World) {
  let g = grids.get(w);
  if (g) return g;
  const [x0, x1, z0, z1] = w.bounds,
    cols = Math.floor(x1 - x0) + 1,
    rows = Math.floor(z1 - z0) + 1,
    free = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) free[j * cols + i] = walkable(w, { x: x0 + i, z: z0 + j }) ? 1 : 0;
  g = { cols, rows, free, flows: new Map() };
  grids.set(w, g);
  return g;
}
/** Calcula a grade no carregamento, fora do primeiro combate. */
export const prepareWorld = (w: World) => void gridOf(w);
const FLOW_REACH = 28;
/** Passos a pé de cada célula até o destino. Depende só do mundo e da célula, então o cache não afeta o resultado. */
function flowTo(w: World, to: Point) {
  const g = gridOf(w),
    [x0, , z0] = w.bounds,
    gi = Math.min(g.cols - 1, Math.max(0, Math.round(to.x - x0))),
    gj = Math.min(g.rows - 1, Math.max(0, Math.round(to.z - z0))),
    key = gj * g.cols + gi,
    known = g.flows.get(key);
  if (known) return known;
  const flow = new Int16Array(g.cols * g.rows).fill(-1),
    queue: number[] = [];
  for (let dj = -1; dj <= 1; dj++)
    for (let di = -1; di <= 1; di++) {
      const i = gi + di,
        j = gj + dj,
        k = j * g.cols + i;
      if (i < 0 || j < 0 || i >= g.cols || j >= g.rows || !g.free[k]) continue;
      flow[k] = 0;
      queue.push(k);
    }
  for (let q = 0; q < queue.length; q++) {
    const k = queue[q],
      d = flow[k] + 1,
      i = k % g.cols;
    if (d > FLOW_REACH) continue;
    for (const n of [i > 0 ? k - 1 : -1, i < g.cols - 1 ? k + 1 : -1, k - g.cols, k + g.cols]) {
      if (n < 0 || n >= flow.length || flow[n] >= 0 || !g.free[n]) continue;
      flow[n] = d;
      queue.push(n);
    }
  }
  if (g.flows.size >= 48) g.flows.delete(g.flows.keys().next().value!);
  g.flows.set(key, flow);
  return flow;
}
/** Para onde um selvagem anda agora: direto se há passagem, senão pela célula visível mais próxima do destino. */
export function stepToward(w: World, a: Point, to: Point): Point {
  if (clearLine(w, a, to)) return to;
  const g = gridOf(w),
    flow = flowTo(w, to),
    [x0, , z0] = w.bounds;
  let best: Point | undefined,
    cost = Infinity;
  for (let j = Math.ceil(a.z - z0 - 3); j <= a.z - z0 + 3; j++)
    for (let i = Math.ceil(a.x - x0 - 3); i <= a.x - x0 + 3; i++) {
      if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) continue;
      const d = flow[j * g.cols + i];
      if (d < 0 || d >= cost) continue;
      const p = { x: x0 + i, z: z0 + j };
      if (distance(p, a) < 0.5 || !clearLine(w, a, p)) continue;
      best = p;
      cost = d;
    }
  return best || to;
}
