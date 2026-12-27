import { catalog, technique } from "../../game-content/src/index";
import { getAttackProfile } from "../../game-content/src/progression-v6";
import {
  distance,
  emit,
  random,
  unit,
  type Actor,
  type Point,
  type Run,
  type Upgrade,
} from "./types";

/** Duração da contenção na esfera, em ticks. Protege o alvo e dá tempo à apresentação. */
export const CAPTURE_TICKS = 90;

export const contained = (r: Run, a: Actor) =>
  (a.containedUntil || 0) > r.tick;

/** Única regra de elegibilidade: usada pela captura e pelo HUD, para que nunca discordem. */
export function captureBlocker(a: Actor): string | undefined {
  if (a.boss || a.capturable === false) return "especie_exclusiva";
  if (a.hp > a.maxHp * 0.7) return "hp_alto";
}

export const CAPTURE_RANGE = 5.5;

/** Alvo da captura: o elegível mais próximo; sem elegíveis, o mais próximo (para explicar a recusa). */
export function captureTarget(r: Run, player: Point): Actor | undefined {
  const near = r.actors
    .filter(
      (a) =>
        a.team === "wild" &&
        a.hp > 0 &&
        !contained(r, a) &&
        distance(a, player) <= CAPTURE_RANGE,
    )
    .sort((a, b) => distance(a, player) - distance(b, player));
  return near.find((a) => !captureBlocker(a)) || near[0];
}

export function hit(
  r: Run,
  a: Actor,
  b: Actor,
  power: number,
  type: string,
  category: "physical" | "special" = "physical",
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
    mult,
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

export function strike(r: Run, a: Actor, aim: Point, skill: boolean) {
  const tech = technique(a.species);
  const atkProf = getAttackProfile(a.species);
  const dir = unit({ x: aim.x - a.x, z: aim.z - a.z });
  if (!dir.x && !dir.z) return;
  a.facing = dir;
  a.state = "cast";
  if (skill) a.skillCd = tech.cooldown;
  else a.cooldown = atkProf.basicCooldown;
  const cappedRangeBonus = Math.min(4, r.rangeBonus || 0);
  const basicRange = atkProf.basicRange + cappedRangeBonus;
  const range = skill ? tech.range + cappedRangeBonus : basicRange;
  emit(r, {
    kind: "cast",
    from: a.id,
    at: { x: a.x, z: a.z },
    type: skill ? tech.type : "normal",
    toAt: {
      x: a.x + dir.x * range,
      z: a.z + dir.z * range,
    },
  });
  const targets = r.actors
    .filter(
      (b) =>
        b.team !== a.team &&
        b.hp > 0 &&
        !contained(r, b) &&
        distance(a, b) <= range,
    )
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
      (skill ? tech.power : atkProf.basicPower) + r.power,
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

export function resolveCapture(r: Run, player: Actor) {
  if (r.balls <= 0) {
    emit(r, {
      kind: "capture_reject",
      type: "sem_esferas",
      at: { x: player.x, z: player.z },
    });
    return;
  }
  const nearby = captureTarget(r, player);
  if (!nearby) {
    emit(r, {
      kind: "capture_reject",
      type: "sem_alvo",
      at: { x: player.x, z: player.z },
    });
    return;
  }
  const blocker = captureBlocker(nearby);
  if (blocker) {
    emit(r, {
      kind: "capture_reject",
      type: blocker,
      to: nearby.id,
      at: { x: nearby.x, z: nearby.z },
    });
    return;
  }
  r.balls--;
  r.captureSuspend = { targetId: nearby.id, untilTick: r.tick + CAPTURE_TICKS };
  nearby.containedUntil = r.tick + CAPTURE_TICKS;
  nearby.windup = 0;
  const chance = nearby.hp <= nearby.maxHp * 0.35 ? 1 : 0.9;
  if (random(r) < chance) {
    r.pending.push(nearby.species);
    nearby.hp = 0;
    nearby.state = "down";
    r.xp += 8;
    emit(r, {
      kind: "capture",
      from: player.id,
      to: nearby.id,
      toAt: { x: player.x, z: player.z },
      at: { x: nearby.x, z: nearby.z },
      type: "capture",
      amount: nearby.species,
    });
  } else {
    emit(r, {
      kind: "escape",
      from: player.id,
      to: nearby.id,
      toAt: { x: player.x, z: player.z },
      at: { x: nearby.x, z: nearby.z },
      type: "escape",
    });
  }
}

export function offer(r: Run): Upgrade[] {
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
