import {
  catalog,
  technique,
  evolution,
  starters,
  playable,
} from "../../game-content/src/index";
import type { SupportSurface } from "./grounding";
export type Point = { x: number; z: number };
export type Collider = Point & { r: number; kind: string };
export type World = {
  seed: number;
  colliders: Collider[];
  bounds: number[];
  spawn: Point;
  objective: Point;
  exit: Point;
  surfaces?: SupportSurface[];
};
export type Command = {
  move: Point;
  aim: Point;
  attack?: boolean;
  skill?: boolean;
  dodge?: boolean;
  interact?: boolean;
  capture?: boolean;
  swap?: number;
  upgrade?: number;
};
export type Actor = Point & {
  id: number;
  species: number;
  hp: number;
  maxHp: number;
  team: "party" | "wild";
  cooldown: number;
  skillCd: number;
  dodgeCd: number;
  invulnerable: number;
  attackCd: number;
  facing: Point;
  boss?: boolean;
  windup: number;
  state: "idle" | "move" | "cast" | "hurt" | "down";
  status: number;
  statusKind?: "burn" | "slow" | "poison";
  statusSource?: number;
};
export type Event = {
  tick: number;
  kind: string;
  from?: number;
  to?: number;
  amount?: number;
  at?: Point;
  type?: string;
  toAt?: Point;
};
export type RunResult = {
  id: string;
  outcome: "success" | "defeat" | "abandon";
  ticks: number;
  captured: number[];
  credits: number;
  research: number;
  damage: number;
  defeated: number;
  seed: number;
  contract: string;
};
export type Upgrade = "power" | "heal" | "range" | "speed";
export const upgradeLabels: Record<Upgrade, string> = {
  power: "Potência +3",
  heal: "Recuperar 25 de vida",
  range: "Alcance +1 m",
  speed: "Velocidade +0,3",
};
export type Run = {
  mode?: Mode;
  offers?: Upgrade[];
  upgrades?: Partial<Record<Upgrade, number>>;
  rerolls?: number;
  rangeBonus?: number;
  speedBonus?: number;
  wave?: number;
  id: string;
  tick: number;
  rng: number;
  world: World;
  actors: Actor[];
  active: number;
  swapCd: number;
  phase: "active" | "extracting" | "result";
  extract: number;
  contract: "research" | "defense";
  progress: number;
  xp: number;
  level: number;
  choices: boolean;
  power: number;
  pending: number[];
  balls: number;
  events: Event[];
  damage: number;
  defeated: number;
  spawnCd: number;
  result?: RunResult;
};
export const DT = 1 / 60;
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export function random(r: { rng: number }) {
  r.rng = (Math.imul(r.rng, 1664525) + 1013904223) >>> 0;
  return r.rng / 4294967296;
}
function unit(v: Point): Point {
  const l = Math.hypot(v.x, v.z);
  return l > 0 ? { x: v.x / l, z: v.z / l } : { x: 0, z: 0 };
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
function actor(
  id: number,
  species: number,
  team: Actor["team"],
  p: Point,
  boss = false,
): Actor {
  const maxHp = team === "party" ? 100 : boss ? 180 : 36;
  return {
    ...p,
    id,
    species,
    team,
    hp: maxHp,
    maxHp,
    cooldown: 0,
    skillCd: 0,
    dodgeCd: 0,
    invulnerable: 0,
    attackCd: 0,
    facing: { x: 0, z: -1 },
    boss,
    windup: 0,
    state: "idle",
    status: 0,
  };
}
export function createRun(
  world: World,
  team: number[],
  contract: Run["contract"] = "research",
): Run {
  if (
    !team.length ||
    team.length > 3 ||
    new Set(team).size !== team.length ||
    team.some(
      (i) =>
        !playable.includes(i) &&
        !starters.some(
          (s) => evolution[s] === i || evolution[evolution[s]] === i,
        ),
    )
  )
    throw new Error("Equipe inválida");
  const r: Run = {
    id: "run-" + world.seed + "-" + Date.now(),
    tick: 0,
    rng: world.seed >>> 0,
    world,
    actors: team.map((id, i) =>
      actor(i + 1, id, "party", {
        x: world.spawn.x + i * 1.4,
        z: world.spawn.z,
      }),
    ),
    active: 0,
    swapCd: 0,
    phase: "active",
    extract: 0,
    contract,
    progress: 0,
    xp: 0,
    level: 1,
    choices: false,
    power: 0,
    pending: [],
    balls: 5,
    events: [],
    damage: 0,
    defeated: 0,
    spawnCd: 2,
  };
  for (let i = 0; i < 5; i++) {
    const p = { x: world.objective.x + (i - 2) * 2, z: world.objective.z + 3 };
    if (walkable(world, p))
      r.actors.push(actor(10 + i, [900, 930, 900, 930, 900][i], "wild", p));
  }
  r.actors.push(actor(20, 900, "wild", world.objective, true));
  return r;
}
function emit(r: Run, e: Omit<Event, "tick">) {
  r.events.push({ ...e, tick: r.tick });
  if (r.events.length > 160) r.events.shift();
}
export function finish(r: Run, outcome: RunResult["outcome"]) {
  if (r.result) return r.result;
  r.phase = "result";
  r.result = {
    id: r.id,
    outcome,
    ticks: r.tick,
    captured: outcome === "success" ? [...r.pending] : [],
    credits:
      outcome === "success" && r.mode !== "training" ? 20 + r.defeated * 2 : 0,
    research: Math.floor(r.xp * (outcome === "success" ? 1 : 0.25)),
    damage: r.damage,
    defeated: r.defeated,
    seed: r.world.seed,
    contract: r.contract,
  };
  return r.result;
}
function hit(r: Run, a: Actor, b: Actor, power: number, type: string) {
  if (b.hp <= 0 || b.invulnerable > 0) return;
  const t = catalog.species.find((s) => s.id === b.species)?.types || [];
  let mult = 1;
  const rel = catalog.types[type as keyof typeof catalog.types] as
    Record<string, string[]> | undefined;
  if (rel)
    for (const v of t) {
      if (rel.no_damage_to?.includes(v)) mult = 0;
      else if (rel.double_damage_to?.includes(v)) mult *= 2;
      else if (rel.half_damage_to?.includes(v)) mult *= 0.5;
    }
  const damage = Math.round(power * mult);
  b.hp = Math.max(0, b.hp - damage);
  b.state = b.hp ? "hurt" : "down";
  if (a.team === "party") r.damage += damage;
  emit(r, {
    kind: "hit",
    from: a.id,
    to: b.id,
    amount: damage,
    at: { x: b.x, z: b.z },
    type,
  });
  if (!b.hp && b.team === "wild") {
    r.defeated++;
    r.xp += 12;
    emit(r, { kind: "defeat", to: b.id });
  }
}
function strike(r: Run, a: Actor, aim: Point, skill: boolean) {
  const tech = technique(a.species);
  const dir = unit({ x: aim.x - a.x, z: aim.z - a.z });
  if (!dir.x && !dir.z) return;
  a.facing = dir;
  a.state = "cast";
  if (skill) a.skillCd = tech.cooldown;
  else a.cooldown = 0.45;
  emit(r, {
    kind: "cast",
    from: a.id,
    at: { x: a.x, z: a.z },
    type: skill ? tech.type : "normal",
    toAt: {
      x: a.x + dir.x * (skill ? tech.range : 4.5),
      z: a.z + dir.z * (skill ? tech.range : 4.5),
    },
  });
  const range = skill ? tech.range + (r.rangeBonus || 0) : 4.5;
  const targets = r.actors
    .filter((b) => b.team !== a.team && b.hp > 0 && distance(a, b) <= range)
    .map((b) => ({
      b,
      d: distance(a, b),
      dot:
        ((b.x - a.x) * dir.x + (b.z - a.z) * dir.z) /
        Math.max(0.01, distance(a, b)),
    }))
    .filter((v) => v.dot > 0.82)
    .sort((u, v) => u.d - v.d);
  const selected =
    skill && tech.type === "grass"
      ? targets.filter((v) => v.dot > 0.65).slice(0, 3)
      : targets.slice(0, 1);
  for (const { b } of selected) {
    hit(
      r,
      a,
      b,
      (skill ? tech.power : 12) + r.power,
      skill ? tech.type : "normal",
    );
    if (skill && b.hp > 0 && random(r) < 0.35) {
      b.status = 2;
      b.statusKind =
        tech.type === "fire"
          ? "burn"
          : tech.type === "water"
            ? "slow"
            : "poison";
      b.statusSource = a.id;
      emit(r, {
        kind: "status",
        to: b.id,
        type: b.statusKind,
        at: { x: b.x, z: b.z },
      });
    }
  }
}
export function step(r: Run, c: Command, remote?: Record<number, Command>) {
  if (r.phase === "result" || (r.choices && c.upgrade === undefined)) return;
  if (r.choices && c.upgrade !== undefined) {
    const choice = r.offers?.[c.upgrade];
    if (!choice) return;
    r.upgrades ??= {};
    r.upgrades[choice] = (r.upgrades[choice] || 0) + 1;
    if (choice === "power") r.power += 3;
    if (choice === "heal")
      for (const a of r.actors.filter((a) => a.team === "party" && a.hp > 0))
        a.hp = Math.min(a.maxHp, a.hp + 25);
    if (choice === "range") r.rangeBonus = (r.rangeBonus || 0) + 1;
    if (choice === "speed") r.speedBonus = (r.speedBonus || 0) + 0.3;
    r.level++;
    if (r.level === 3) {
      for (const a of r.actors.filter((a) => a.team === "party" && a.hp > 0)) {
        if (evolution[a.species]) {
          a.species = evolution[a.species];
          const ratio = a.hp / a.maxHp;
          a.maxHp += 12;
          a.hp = Math.round(a.maxHp * ratio);
          emit(r, { kind: "evolve", from: a.id, at: { x: a.x, z: a.z } });
        }
      }
    }
    r.choices = false;
    r.offers = [];
    return;
  }
  r.tick++;
  const dt = DT;
  r.swapCd = Math.max(0, r.swapCd - dt);
  for (const a of r.actors) {
    for (const k of [
      "cooldown",
      "skillCd",
      "dodgeCd",
      "invulnerable",
      "attackCd",
      "status",
    ] as const)
      a[k] = Math.max(0, a[k] - dt);
    if (a.hp > 0) a.state = "idle";
    if (
      a.status > 0 &&
      a.hp > 0 &&
      r.tick % 60 === 0 &&
      (a.statusKind === "burn" || a.statusKind === "poison")
    ) {
      const source = r.actors.find((v) => v.id === a.statusSource);
      if (source) hit(r, source, a, 3, "normal");
    }
    if (a.status === 0) a.statusKind = undefined;
  }
  const party = r.actors.filter((a) => a.team === "party");
  let player = party[r.active];
  if (!remote && c.swap !== undefined && r.swapCd === 0) {
    const next = (r.active + c.swap + party.length) % party.length;
    if (party[next]?.hp > 0 && next !== r.active) {
      r.active = next;
      r.swapCd = 5;
      player = party[next];
      emit(r, { kind: "swap", to: player.id });
    }
  }
  const controls = remote
    ? party
        .filter((a) => remote[a.id])
        .map((a) => ({ player: a, c: remote[a.id] }))
    : [{ player, c }];
  for (const control of controls) {
    const { player, c } = control;
    if (player.hp > 0) {
      const dir = unit(c.move);
      if (dir.x || dir.z) {
        player.facing = dir;
        player.state = "move";
        moveActor(
          r.world,
          player,
          {
            x: dir.x * (5 + (r.speedBonus || 0)),
            z: dir.z * (5 + (r.speedBonus || 0)),
          },
          dt,
        );
      }
      if (c.dodge && player.dodgeCd === 0) {
        const d = dir.x || dir.z ? dir : player.facing;
        moveActor(r.world, player, { x: d.x * 18, z: d.z * 18 }, 0.18);
        player.dodgeCd = 2;
        player.invulnerable = 0.35;
        emit(r, { kind: "dodge", from: player.id });
      }
      if (c.attack && player.cooldown === 0) strike(r, player, c.aim, false);
      if (c.skill && player.skillCd === 0) strike(r, player, c.aim, true);
      if (c.capture && r.balls > 0) {
        const target = r.actors
          .filter(
            (a) =>
              a.team === "wild" &&
              a.hp > 0 &&
              a.hp < a.maxHp * 0.6 &&
              distance(a, player) < 4,
          )
          .sort((a, b) => distance(a, player) - distance(b, player))[0];
        if (target) {
          r.balls--;
          if (random(r) < 0.85 && !target.boss) {
            r.pending.push(target.species);
            target.hp = 0;
            target.state = "down";
            r.xp += 8;
            emit(r, { kind: "capture", to: target.id });
          } else emit(r, { kind: "escape", to: target.id });
        }
      }
      if (
        c.interact &&
        distance(player, r.world.objective) < 3 &&
        r.contract === "research" &&
        r.progress === 0
      ) {
        r.progress = 1;
        r.xp += 15;
        emit(r, { kind: "objective" });
      }
      const ready =
        r.contract === "research" ? r.progress >= 1 : r.defeated >= 5;
      if (
        c.interact &&
        ready &&
        distance(player, r.world.exit) < 3 &&
        r.phase === "active"
      ) {
        r.phase = "extracting";
        r.extract = 5;
        emit(r, { kind: "extract" });
      }
    }
  }
  if (r.phase === "extracting") {
    if (
      controls.some(
        (v) => v.player.hp > 0 && distance(v.player, r.world.exit) > 3,
      )
    ) {
      r.phase = "active";
      r.extract = 0;
    } else {
      r.extract -= dt;
      if (r.extract <= 0) finish(r, "success");
    }
  }
  for (const a of party) {
    if (a === player || remote?.[a.id] || a.hp <= 0) continue;
    const side = party.indexOf(a) % 2 === 0 ? 1 : -1,
      f = player.facing;
    const slot = {
      x: player.x - f.x * 1.5 + f.z * side * 1.25,
      z: player.z - f.z * 1.5 - f.x * side * 1.25,
    };
    if (distance(a, slot) > 0.25) {
      const v = unit({ x: slot.x - a.x, z: slot.z - a.z });
      moveActor(
        r.world,
        a,
        { x: v.x * 4.5, z: v.z * 4.5 },
        Math.min(dt, distance(a, slot) / 4.5),
      );
      a.facing = v;
      a.state = "move";
    }
    const target = r.actors.find(
      (b) => b.team === "wild" && b.hp > 0 && distance(a, b) < 4,
    );
    if (target && a.cooldown === 0) strike(r, a, target, false);
  }
  for (const a of r.actors.filter((a) => a.team === "wild" && a.hp > 0)) {
    const target = party
      .filter((p) => p.hp > 0)
      .sort((p, q) => distance(p, a) - distance(q, a))[0];
    if (!target) break;
    const d = distance(a, target);
    const enraged = !!a.boss && a.hp < a.maxHp / 2;
    const reach = enraged ? 3.5 : 2.1;
    if (d < reach) {
      if (a.windup > 0) {
        a.windup -= dt;
        if (a.windup <= 0) {
          hit(r, a, target, a.boss ? 16 : 8, "normal");
          a.attackCd = 1.4;
        }
      } else if (a.attackCd === 0) {
        a.windup = enraged ? 0.45 : 0.65;
        emit(r, {
          kind: "warning",
          from: a.id,
          amount: reach,
          at: { x: a.x, z: a.z },
        });
      }
    } else if (d < 15) {
      const v = unit({ x: target.x - a.x, z: target.z - a.z });
      a.facing = v;
      moveActor(
        r.world,
        a,
        {
          x:
            v.x *
            (enraged ? 3.3 : a.boss ? 2.2 : 2.5) *
            (a.statusKind === "slow" ? 0.6 : 1),
          z:
            v.z *
            (enraged ? 3.3 : a.boss ? 2.2 : 2.5) *
            (a.statusKind === "slow" ? 0.6 : 1),
        },
        dt,
      );
      a.state = "move";
    }
  }
  if (!player.hp) {
    const i = party.findIndex((a) => a.hp > 0);
    if (i >= 0) {
      r.active = i;
      r.swapCd = 5;
    } else finish(r, "defeat");
  }
  if (r.contract === "defense" && r.defeated >= 5) r.progress = 5;
  r.spawnCd -= dt;
  if (
    r.mode !== "training" &&
    r.mode !== "bossrush" &&
    r.spawnCd <= 0 &&
    r.actors.filter((a) => a.team === "wild" && a.hp > 0).length < 12
  ) {
    const a = random(r) * Math.PI * 2;
    const p = {
      x: player.x + Math.cos(a) * 13,
      z: player.z + Math.sin(a) * 13,
    };
    if (walkable(r.world, p)) {
      r.actors.push(
        actor(
          Math.max(...r.actors.map((a) => a.id)) + 1,
          encounter(r),
          "wild",
          p,
        ),
      );
      r.spawnCd = Math.max(2, 8 - r.tick / 1800);
    } else r.spawnCd = 1;
  }
  if (r.mode === "training") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0))
      r.actors.push(
        actor(Math.max(...r.actors.map((a) => a.id)) + 1, 930, "wild", {
          x: player.x,
          z: player.z - 6,
        }),
      );
    r.xp = 0;
    r.choices = false;
  } else if (r.mode === "bossrush") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0)) {
      if ((r.wave || 1) >= 3) finish(r, "success");
      else {
        r.wave = (r.wave || 1) + 1;
        r.actors.push(
          actor(
            Math.max(...r.actors.map((a) => a.id)) + 1,
            900,
            "wild",
            { x: player.x, z: player.z - 8 },
            true,
          ),
        );
      }
    }
  } else if (r.mode === "survivors" && r.tick >= 180 * 60) {
    finish(r, "success");
  }
  if (r.mode !== "training" && r.xp >= r.level * 30 && !r.choices) {
    const options = offer(r);
    if (options.length) {
      r.choices = true;
      r.offers = options;
      r.rerolls = 1;
    } else r.level++;
  }
  if (r.actors.length > 100)
    r.actors = r.actors.filter((a) => a.hp > 0 || a.team === "party");
}
export function snapshot(r: Run) {
  return structuredClone(r);
}
export class FixedClock {
  private accumulator = 0;
  advance(delta: number, paused: boolean, update: () => void) {
    if (paused) {
      this.accumulator = 0;
      return 0;
    }
    this.accumulator += Math.min(Math.max(delta, 0), 0.1);
    let n = 0;
    while (this.accumulator >= DT && n < 6) {
      update();
      this.accumulator -= DT;
      n++;
    }
    return n;
  }
}

export function createCoopRun(
  world: World,
  species: number[],
  contract: Run["contract"] = "research",
): Run {
  if (
    species.length < 2 ||
    species.length > 4 ||
    species.some((id) => !starters.includes(id))
  )
    throw new Error("Equipe cooperativa inválida");
  const r = createRun(world, [species[0]], contract);
  species.slice(1).forEach((id, i) =>
    r.actors.unshift(
      actor(i + 2, id, "party", {
        x: world.spawn.x + (i + 1) * 1.3,
        z: world.spawn.z,
      }),
    ),
  );
  r.actors.sort((a, b) => a.id - b.id);
  return r;
}

export function environment(r: Run) {
  const phase = (r.tick % 21600) / 21600;
  return {
    night: Math.max(0, Math.sin((phase - 0.25) * Math.PI * 2)),
    rain: Math.floor((r.tick + r.world.seed * 7) / 3600) % 3 === 1,
  };
}
function encounter(r: Run) {
  const env = environment(r);
  const pool = env.rain
    ? [930, 930, 900]
    : env.night > 0.5
      ? [900, 930, 930, 900]
      : [900, 930];
  return pool[Math.floor(random(r) * pool.length)];
}

export type Mode =
  "expedition" | "training" | "survivors" | "endless" | "bossrush";
export function createMode(world: World, team: number[], mode: Mode): Run {
  const r = createRun(world, team, "defense");
  if (mode === "expedition") return createRun(world, team, "research");
  r.mode = mode;
  r.actors = r.actors.filter((a) => a.team === "party");
  r.actors.push(
    actor(
      20,
      mode === "bossrush" ? 900 : 930,
      "wild",
      { x: world.spawn.x, z: world.spawn.z - 8 },
      mode === "bossrush",
    ),
  );
  r.spawnCd = 1;
  r.wave = 1;
  return r;
}

function offer(r: Run): Upgrade[] {
  const pool: Upgrade[] = (
    ["power", "heal", "range", "speed"] as Upgrade[]
  ).filter((k) => (r.upgrades?.[k] || 0) < 5);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random(r) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}
export function reroll(r: Run) {
  if (!r.choices || !r.rerolls) return false;
  r.rerolls--;
  r.offers = offer(r);
  return true;
}
