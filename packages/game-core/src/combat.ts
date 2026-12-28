import { catalog, technique } from "../../game-content/src/index";
import { passiveOf } from "../../game-content/src/passives";
import { blocks, moveActor, sees } from "./movement";
import { getAttackProfile } from "../../game-content/src/progression-v6";
import {
  distance,
  emit,
  nextId,
  random,
  unit,
  type Actor,
  type Point,
  type Run,
  type Upgrade,
} from "./types";

export const contained = (r: Run, a: Actor) =>
  (a.containedUntil || 0) > r.tick;

export function hit(
  r: Run,
  a: Actor,
  b: Actor,
  power: number,
  type: string,
  category: "physical" | "special" = "physical",
  cast?: number,
) {
  if (b.hp <= 0 || b.invulnerable > 0 || contained(r, b)) return;
  const attacker = catalog.species.find((s) => s.id === a.species);
  const defender = catalog.species.find((s) => s.id === b.species);
  const t = defender?.types || [];
  let mult = 1;
  const rel = catalog.types[type as keyof typeof catalog.types] as
    | Record<string, string[]>
    | undefined;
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
  // Passivas valem para a equipe: primeiro o ataque, depois a defesa, e o arredondamento uma vez só no fim.
  const mine = a.team === "party" ? passiveOf(a.species) : undefined,
    theirs = b.team === "party" ? passiveOf(b.species) : undefined;
  const passive = (mine?.fury && a.hp <= a.maxHp / 2 ? mine.fury : 1) * (theirs?.taken ?? 1);
  const scaled = power * (0.55 + atk / (atk + def + 25)) * passive;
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
    mult,
    ...(cast ? { cast } : {}),
  });
  const spare = b.breath ? b : r;
  if (!b.hp && b.team === "party" && spare.breath) {
    spare.breath--;
    b.hp = Math.round(b.maxHp * 0.4);
    b.state = "hurt";
    b.invulnerable = 1.5;
    emit(r, { kind: "revive", to: b.id, amount: b.hp, at: { x: b.x, z: b.z } });
  }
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
        emit(r, {
          kind: "drop",
          to: dropId,
          type: itemId,
          at: { x: b.x, z: b.z },
        });
      }
    }
  }
}

/** Empurra ou avança em passos curtos, respeitando colisão e água. */
const shove = (r: Run, a: Actor, dir: Point, meters: number) =>
  moveActor(r.world, a, { x: dir.x * meters * 60, z: dir.z * meters * 60 }, 1 / 60);

export const powerOf = (r: Run, a: Actor) => r.power + (a.power || 0);
export const rangeBonusOf = (r: Run, a: Actor) => Math.min(4, (r.rangeBonus || 0) + (a.rangeBonus || 0));
export const speedOf = (r: Run, a: Actor, base: number) =>
  (base + (r.speedBonus || 0) + (a.speedBonus || 0)) * (passiveOf(a.species).speed || 1);

/** Recarga e alcance da técnica equipada, já com a passiva. Mesmos números para o núcleo e para o HUD. */
export function techniqueOf(a: Pick<Actor, "species" | "move">) {
  const move = technique(a.species, a.move),
    p = passiveOf(a.species);
  return {
    ...move,
    cooldown: move.cooldown * (p.recharge?.type === move.type ? p.recharge.factor : 1),
    range: move.range + (p.reach?.type === move.type ? p.reach.meters : 0),
  };
}

const basic = (a: Actor) => {
  const p = getAttackProfile(a.species);
  return { type: "normal", category: "physical" as const, power: p.basicPower, range: p.basicRange, windup: p.basicWindup, shot: p.basicShot, targets: 1, arc: 0.82, id: undefined, dash: undefined, push: undefined, status: undefined };
};

/** Intenção: gasta a recarga e começa a preparação. O golpe sai em `advanceActions`. */
export function strike(r: Run, a: Actor, aim: Point & { id?: number }, skill: boolean) {
  if (a.action) return;
  const dir = unit({ x: aim.x - a.x, z: aim.z - a.z });
  if (!dir.x && !dir.z) return;
  const move = skill ? techniqueOf(a) : basic(a);
  a.facing = dir;
  a.state = "cast";
  if (skill) a.skillCd = techniqueOf(a).cooldown;
  else a.cooldown = getAttackProfile(a.species).basicCooldown;
  const cast = nextId(r);
  a.action = { cast, skill, dir, at: r.tick + move.windup, ...(aim.id ? { target: aim.id } : {}) };
  emit(r, { kind: "windup", from: a.id, at: { x: a.x, z: a.z }, type: move.type, amount: move.windup, cast, ...(move.id ? { move: move.id } : {}) });
}

/** A esquiva cancela um golpe que ainda não saiu e devolve quase toda a recarga: o clique não se perde. */
export function cancelAction(a: Actor) {
  if (!a.action) return;
  if (a.action.skill) a.skillCd = Math.min(a.skillCd, 0.3);
  else a.cooldown = 0;
  delete a.action;
}

export function advanceActions(r: Run) {
  for (const a of r.actors) {
    if (!a.action) continue;
    if (a.hp <= 0) delete a.action;
    else if (r.tick >= a.action.at) release(r, a);
  }
}

function release(r: Run, a: Actor) {
  const { skill, cast, target } = a.action!;
  const move = skill ? techniqueOf(a) : basic(a);
  // Golpe com alvo escolhido acompanha o alvo durante a preparação.
  const mark = target ? r.actors.find((b) => b.id === target && b.hp > 0) : undefined,
    turned = mark ? unit({ x: mark.x - a.x, z: mark.z - a.z }) : a.action!.dir,
    dir = turned.x || turned.z ? turned : a.action!.dir;
  delete a.action;
  a.facing = dir;
  a.state = "cast";
  const from = { x: a.x, z: a.z };
  if (move.dash) shove(r, a, dir, move.dash);
  const range = move.range + rangeBonusOf(r, a);
  emit(r, {
    kind: "cast",
    from: a.id,
    at: from,
    type: move.type,
    cast,
    ...(move.id ? { move: move.id } : {}),
    toAt: { x: a.x + dir.x * range, z: a.z + dir.z * range },
  });
  const power = move.power + powerOf(r, a);
  if (move.shot) {
    (r.shots ??= []).push({ id: nextId(r), from: a.id, team: a.team, x: a.x, z: a.z, dir, speed: move.shot, left: range, type: move.type, power, category: move.category, skill, cast });
    return;
  }
  r.actors
    .filter((b) => b.team !== a.team && b.hp > 0 && !contained(r, b) && distance(a, b) <= range && sees(r.world, a, b))
    .map((b) => ({ b, d: distance(a, b), dot: ((b.x - a.x) * dir.x + (b.z - a.z) * dir.z) / Math.max(0.01, distance(a, b)) }))
    .filter((v) => v.dot >= move.arc - 1e-9 || (!!move.dash && v.d < 1.2))
    .sort((u, v) => u.d - v.d)
    .slice(0, move.targets)
    .forEach(({ b }) => land(r, a, b, { ...move, power, skill, cast }));
}

/** Consequências de um golpe da equipe que encostou no alvo. */
function land(r: Run, a: Actor, b: Actor, m: { type: string; category: "physical" | "special"; power: number; skill: boolean; cast: number }) {
  const before = b.hp;
  hit(r, a, b, m.power, m.type, m.category, m.cast);
  if (!m.skill || a.team !== "party" || b.hp >= before) return;
  const tech = techniqueOf(a),
    passive = passiveOf(a.species);
  if (b.hp > 0) {
    if (tech.push && !b.boss) shove(r, b, unit({ x: b.x - a.x, z: b.z - a.z }), tech.push);
    if (tech.status && random(r) < tech.status.chance) {
      b.status = tech.status.seconds * (tech.status.kind === "burn" ? passive.burn || 1 : 1);
      b.statusKind = tech.status.kind;
      b.statusSource = a.id;
      emit(r, { kind: "status", to: b.id, type: b.statusKind, at: { x: b.x, z: b.z } });
    }
  }
  if (!passive.mend || r.tick < (a.mendAt || 0)) return;
  const hurt = r.actors
    .filter((v) => v.team === "party" && v.hp > 0 && v.hp < v.maxHp)
    .sort((u, v) => u.hp / u.maxHp - v.hp / v.maxHp)[0];
  if (!hurt) return;
  const amount = Math.min(passive.mend.amount, hurt.maxHp - hurt.hp);
  hurt.hp += amount;
  a.mendAt = r.tick + passive.mend.seconds * 60;
  emit(r, { kind: "mend", from: a.id, to: hurt.id, amount, at: { x: hurt.x, z: hurt.z } });
}

/** Projéteis têm posição própria: param na parede, atravessam quem está esquivando e somem no fim do alcance. */
export function advanceShots(r: Run, dt: number) {
  if (!r.shots?.length) return;
  r.shots = r.shots.filter((s) => {
    const reach = Math.min(s.left, s.speed * dt),
      n = Math.max(1, Math.ceil(reach / 0.25));
    for (let i = 0; i < n; i++) {
      s.x += (s.dir.x * reach) / n;
      s.z += (s.dir.z * reach) / n;
      if (r.world.colliders.some((c) => blocks(c) && distance(c, s) < c.r * 0.85)) {
        emit(r, { kind: "fizzle", at: { x: s.x, z: s.z }, type: s.type, cast: s.cast });
        return false;
      }
      const b = r.actors.find((v) => v.team !== s.team && v.hp > 0 && v.invulnerable <= 0 && !contained(r, v) && distance(v, s) < (v.boss ? 1.1 : 0.75)),
        a = b && r.actors.find((v) => v.id === s.from);
      if (a && b) {
        land(r, a, b, s);
        return false;
      }
    }
    s.left -= reach;
    return s.left > 1e-6;
  });
}

export function offer(r: Run, taken = r.upgrades): Upgrade[] {
  const pool: Upgrade[] = (
    ["power", "heal", "range", "speed"] as Upgrade[]
  ).filter((k) => (taken?.[k] || 0) < 5);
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
