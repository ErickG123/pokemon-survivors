import {
  catalog,
  technique,
  evolution,
  starters,
  playable,
} from "../../game-content/src/index";
import type { SupportSurface } from "./grounding";
import type { RunResult } from "../../contracts/src/index";
export type { RunResult };
import {
  authorizeExclusive,
  normalEncounters,
  selectNormal,
  type EncounterContext,
  type Rarity,
} from "../../game-content/src/encounters";
export type Point = { x: number; z: number };
export type Collider = Point & { r: number; kind: string };
export type World = {
  seed: number;
  biome?: string;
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
  autoAttack?: boolean;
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
  dodgeTime?: number;
  dodgeDir?: Point;
  invulnerable: number;
  attackCd: number;
  facing: Point;
  boss?: boolean;
  encounterId?: string;
  spawnReason?: string;
  rarity?: Rarity;
  capturable?: boolean;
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
export type Upgrade = "power" | "heal" | "range" | "speed";
export const upgradeLabels: Record<Upgrade, string> = {
  power: "Potência +3",
  heal: "Recuperar 25 de vida",
  range: "Alcance +1 m",
  speed: "Velocidade +0,3",
};
export type Run = {
  mode?: Mode;
  contentVersion?: number;
  missionId?: string;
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
  encounterHistory?: Record<string, { count: number; tick: number }>;
  captureSuspend?: { targetId: number; untilTick: number };
  drops?: { id: number; itemId: string; x: number; z: number }[];
  lootSatchel?: Record<string, number>;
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
  mode?: Mode,
  cooperative = false,
): Run {
  if (
    (cooperative ? team.length < 2 || team.length > 4 || team.some(id => !starters.includes(id)) :
    !team.length || team.length > 3 || new Set(team).size !== team.length || team.some(
      (i) =>
        !playable.includes(i) &&
        !starters.some(
          (s) => evolution[s] === i || evolution[evolution[s]] === i,
        ),
    ))
  )
    throw new Error("Equipe inválida");
  const r: Run = {
    ...(mode ? { mode } : {}),
    contentVersion: 1,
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
  if (!mode || mode === "expedition") {
    spawnExclusive(r, "ruin-guardian", world.objective, "objective", "objective", true);
    for (let i = 0; i < 5; i++)
      spawnNormal(r, { x: world.objective.x + (i - 2) * 3, z: world.objective.z + 6 });
  }
  return r;
}
function encounterContext(r: Run, p: Point): EncounterContext {
  const env = environment(r);
  const biome = r.world.biome || "unknown";
  return {
    biome, zone: biome === "coast" && p.x >= 8 ? "shore" : p.z < 0 && biome === "forest" ? "grove" : "trail",
    weather: env.rain ? "rain" : "clear", time: env.night > .5 ? "night" : "day",
    mode: r.mode || "expedition", level: r.level,
  };
}
function spawnSpace(r: Run, p: Point) {
  return walkable(r.world, p) && !r.actors.some(a => a.hp > 0 && distance(a, p) < 2.4);
}
function addEncounter(r: Run, species: number, p: Point, id: string, rarity: Rarity, capturable: boolean, boss = false) {
  const next = Math.max(...r.actors.map(a => a.id)) + 1;
  const a = actor(next, species, "wild", p, boss);
  Object.assign(a, { encounterId: id, spawnReason: id, rarity, capturable });
  r.actors.push(a);
  r.encounterHistory ??= {};
  r.encounterHistory[id] = { count: (r.encounterHistory[id]?.count || 0) + 1, tick: r.tick };
  emit(r, { kind: "spawn", from: next, at: { ...p }, type: id });
  return true;
}
export function spawnNormal(r: Run, p: Point) {
  if (!spawnSpace(r, p)) return false;
  const ctx = encounterContext(r, p);
  const eligible = normalEncounters.filter(e => {
    const history = r.encounterHistory?.["fauna-" + e.species];
    return r.actors.filter(a => a.hp > 0 && a.encounterId === "fauna-" + e.species).length < e.limit &&
      (!history || r.tick - history.tick >= e.cooldown * 60);
  });
  const entry = selectNormal(ctx, random(r), eligible);
  return entry ? addEncounter(r, entry.species, p, "fauna-" + entry.species, entry.rarity, entry.capturable) : false;
}
function spawnExclusive(r: Run, id: string, p: Point, location: string, gate: string, gateSatisfied: boolean) {
  const species = id === "training-target" ? 930 : 900;
  const history = r.encounterHistory?.[id];
  const validLocation = location === "objective" ? distance(p, r.world.objective) < 3
    : location === "arena" ? distance(p, {x:r.world.spawn.x, z:r.world.spawn.z-8}) < 6
    : location === "training" && distance(p, r.actors.find(a=>a.team==="party") || r.world.spawn) < 12;
  const definition = authorizeExclusive({id, species, biome:r.world.biome || "unknown",
    mode:r.mode || "expedition", location, gate, gateSatisfied:gateSatisfied && validLocation,
    appearances:history?.count || 0, elapsed:history ? (r.tick-history.tick)/60 : 0});
  if (!definition || !spawnSpace(r,p)) return false;
  return addEncounter(r, species, p, id, id === "training-target" ? "exclusive" : "elite",
    definition.capturable, id !== "training-target");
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
function hit(
  r: Run,
  a: Actor,
  b: Actor,
  power: number,
  type: string,
  category: "physical" | "special" = "physical",
) {
  if (b.hp <= 0 || b.invulnerable > 0) return;
  const attacker = catalog.species.find((s) => s.id === a.species);
  const defender = catalog.species.find((s) => s.id === b.species);
  const t = defender?.types || [];
  let mult = 1;
  const rel = catalog.types[type as keyof typeof catalog.types] as
    Record<string, string[]> | undefined;
  if (rel)
    for (const v of t) {
      if (rel.no_damage_to?.includes(v)) mult = 0;
      else if (rel.double_damage_to?.includes(v)) mult *= 2;
      else if (rel.half_damage_to?.includes(v)) mult *= 0.5;
    }
  const atk =
    category === "special"
      ? attacker?.stats["special-attack"] || 55
      : attacker?.stats.attack || 55;
  const def =
    category === "special"
      ? defender?.stats["special-defense"] || 50
      : defender?.stats.defense || 50;
  const scaled = power * (0.55 + atk / (atk + def + 25));
  const damage = mult === 0 ? 0 : Math.max(1, Math.round(scaled * mult));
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
    if (r.mode !== "training" && random(r) < 0.35) {
      r.drops ??= [];
      if (r.drops.length < 24) {
        const itemId = random(r) < 0.65 ? "capture_orb_plus" : "field_kit";
        const dropId = r.tick * 100 + b.id;
        r.drops.push({ id: dropId, itemId, x: b.x, z: b.z });
        emit(r, { kind: "drop", to: dropId, type: itemId, at: { x: b.x, z: b.z } });
      }
    }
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
      skill ? "special" : "physical",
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
      if ((player.dodgeTime || 0) > 0 && player.dodgeDir) {
        player.dodgeTime = Math.max(0, (player.dodgeTime || 0) - dt);
        player.state = "move";
        moveActor(
          r.world,
          player,
          { x: player.dodgeDir.x * 16, z: player.dodgeDir.z * 16 },
          dt,
        );
        if (r.tick % 3 === 0) {
          emit(r, { kind: "dodge", from: player.id, at: { x: player.x, z: player.z }, type: "dodge" });
        }
      } else if (dir.x || dir.z) {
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
        player.dodgeDir = d;
        player.dodgeTime = 0.2;
        player.dodgeCd = 2;
        player.invulnerable = 0.35;
        moveActor(r.world, player, { x: d.x * 16, z: d.z * 16 }, dt);
        emit(r, { kind: "dodge", from: player.id, at: { x: player.x, z: player.z }, type: "dodge" });
      }
      if (c.attack && player.cooldown === 0) {
        strike(r, player, c.aim, false);
      } else if (c.autoAttack && player.cooldown === 0) {
        const autoRange = 6.0 + (r.rangeBonus || 0);
        const suspendedId =
          r.captureSuspend && r.tick < r.captureSuspend.untilTick
            ? r.captureSuspend.targetId
            : undefined;
        const autoTarget = r.actors
          .filter(
            (a) =>
              a.team === "wild" &&
              a.hp > 0 &&
              a.id !== suspendedId &&
              distance(a, player) <= autoRange,
          )
          .sort((a, b) => distance(a, player) - distance(b, player))[0];
        if (autoTarget) {
          strike(r, player, autoTarget, false);
        }
      }
      if (c.skill && player.skillCd === 0) strike(r, player, c.aim, true);
      if (c.capture) {
        if (r.balls <= 0) {
          emit(r, { kind: "capture_reject", type: "sem_esferas", at: { x: player.x, z: player.z } });
        } else {
          const nearby = r.actors
            .filter((a) => a.team === "wild" && a.hp > 0 && distance(a, player) <= 5.5)
            .sort((a, b) => distance(a, player) - distance(b, player))[0];
          if (!nearby) {
            emit(r, { kind: "capture_reject", type: "sem_alvo", at: { x: player.x, z: player.z } });
          } else if (nearby.boss || nearby.capturable === false) {
            emit(r, { kind: "capture_reject", type: "especie_exclusiva", at: { x: nearby.x, z: nearby.z } });
          } else if (nearby.hp > nearby.maxHp * 0.7) {
            emit(r, { kind: "capture_reject", type: "hp_alto", at: { x: nearby.x, z: nearby.z } });
          } else {
            r.balls--;
            r.captureSuspend = { targetId: nearby.id, untilTick: r.tick + 90 };
            const chance = nearby.hp <= nearby.maxHp * 0.35 ? 1 : 0.9;
            if (random(r) < chance) {
              r.pending.push(nearby.species);
              nearby.hp = 0;
              nearby.state = "down";
              r.xp += 8;
              emit(r, { kind: "capture", to: nearby.id, at: { x: nearby.x, z: nearby.z }, type: "capture" });
            } else {
              emit(r, { kind: "escape", to: nearby.id, at: { x: nearby.x, z: nearby.z }, type: "escape" });
            }
          }
        }
      }
      if (r.drops?.length) {
        const remaining: NonNullable<Run["drops"]> = [];
        for (const d of r.drops) {
          if (distance(d, player) <= 1.8) {
            r.lootSatchel ??= {};
            r.lootSatchel[d.itemId] = (r.lootSatchel[d.itemId] || 0) + 1;
            emit(r, { kind: "pickup", to: d.id, type: d.itemId, at: { x: d.x, z: d.z } });
          } else {
            remaining.push(d);
          }
        }
        r.drops = remaining;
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
      let sx = 0, sz = 0;
      for (const other of r.actors) {
        if (other.id === a.id || other.hp <= 0 || other.team !== "wild") continue;
        const dx = a.x - other.x, dz = a.z - other.z;
        const dd = Math.hypot(dx, dz);
        if (dd > 0.01 && dd < 1.35) {
          sx += (dx / dd) * (1.35 - dd);
          sz += (dz / dd) * (1.35 - dd);
        }
      }
      const v = unit({ x: target.x - a.x + sx * 1.4, z: target.z - a.z + sz * 1.4 });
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
    if (spawnNormal(r, p)) {
      r.spawnCd = Math.max(2, 8 - r.tick / 1800);
    } else r.spawnCd = 1;
  }
  if (r.mode === "training") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0))
      spawnExclusive(r, "training-target", { x:player.x, z:player.z-6 }, "training", "practice", true);
    r.xp = 0;
    r.choices = false;
  } else if (r.mode === "bossrush") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0)) {
      if ((r.wave || 1) >= 3) finish(r, "success");
      else {
        r.wave = (r.wave || 1) + 1;
        spawnExclusive(r, "guardian-trial", { x:r.world.spawn.x, z:r.world.spawn.z-8 },
          "arena", "wave", r.wave <= 3);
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
  return createRun(world, species, contract, undefined, true);
}

export function environment(r: Run) {
  const phase = (r.tick % 21600) / 21600;
  return {
    night: Math.max(0, Math.sin((phase - 0.25) * Math.PI * 2)),
    rain: Math.floor((r.tick + r.world.seed * 7) / 3600) % 3 === 1,
  };
}
export type Mode =
  "expedition" | "training" | "survivors" | "endless" | "bossrush";
export function createMode(world: World, team: number[], mode: Mode): Run {
  if (mode === "expedition") return createRun(world, team, "research");
  const r = createRun(world, team, "defense", mode);
  const point = { x:world.spawn.x, z:world.spawn.z-8 };
  if (mode === "bossrush") spawnExclusive(r, "guardian-trial", point, "arena", "wave", true);
  else if (mode === "training") spawnExclusive(r, "training-target", point, "training", "practice", true);
  else spawnNormal(r, point);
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
