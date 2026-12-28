import { species, technique, typeChart } from "../../game-content/src/index";
import { foeOf } from "../../game-content/src/foes";
import { passiveOf } from "../../game-content/src/passives";
import { gearOf } from "../../game-content/src/items";
import { lootFor } from "./bag";
import { applyEffect, modOf } from "./effects";
import { blocks, moveActor, openSpot, sees } from "./movement";
import { getAttackProfile } from "../../game-content/src/progression-v6";
import {
  distance,
  emit,
  nextId,
  random,
  tally,
  unit,
  type Actor,
  type Point,
  type Run,
  type Upgrade,
} from "./types";

export const contained = (r: Run, a: Actor) =>
  (a.containedUntil || 0) > r.tick;

/** Ritmo tranquilo: quanto do dano chega, quanto o aviso dos golpes demora a mais e quanto da recompensa fica. */
export const ASSIST = { taken: 0.5, warning: 1.35, reward: 0.7 } as const;
type Blow = { from?: number; type: string; mult?: number; cast?: number };
/** Porta única da perda de vida: golpe, efeito contínuo e área passam por aqui, e a queda conta uma vez só. */
export function wound(r: Run, b: Actor, damage: number, blow: Blow) {
  if (b.hp <= 0) return;
  const a = blow.from === undefined ? undefined : r.actors.find((v) => v.id === blow.from);
  if (b.team === "party") {
    if (r.assist && damage > 0) damage = Math.max(1, Math.round(damage * ASSIST.taken));
    const key = a ? "s" + a.species : "t" + blow.type;
    (r.hurtBy ??= {})[key] = (r.hurtBy[key] || 0) + Math.min(damage, b.hp);
  }
  b.hp = Math.max(0, b.hp - damage);
  b.state = b.hp ? "hurt" : "down";
  if (a?.team === "party") r.damage += damage;
  emit(r, { kind: "hit", ...(blow.from === undefined ? {} : { from: blow.from }), to: b.id, amount: damage, at: { x: b.x, z: b.z }, type: blow.type, mult: blow.mult ?? 1, ...(blow.cast ? { cast: blow.cast } : {}) });
  if (b.hp) return;
  b.effects = [];
  const spare = b.breath ? b : r;
  if (b.team === "party") {
    if (!spare.breath) return;
    spare.breath--;
    b.hp = Math.round(b.maxHp * 0.4);
    b.state = "hurt";
    b.invulnerable = 1.5;
    emit(r, { kind: "revive", to: b.id, amount: b.hp, at: { x: b.x, z: b.z } });
    return;
  }
  r.defeated++;
  r.xp += 12;
  emit(r, { kind: "defeat", to: b.id });
  const winner = a?.team === "party" ? a : r.actors.find((v) => v.team === "party")!;
  if (r.mode === "training") return;
  tally(r, winner, "defeated");
  if (b.boss) tally(r, winner, "elites");
  if ((r.drops ??= []).length >= 24) return;
  lootFor(r, b.boss ? "elite" : "mob", `ko-${b.id}`).forEach((d, i) => {
    // O item cai onde dá para pegar: nunca dentro de parede ou na água.
    const at = openSpot(r.world, { x: b.x + i * 0.9, z: b.z }),
      id = nextId(r);
    r.drops!.push({ id, itemId: d.item, quantity: d.quantity, x: at.x, z: at.z });
    emit(r, { kind: "drop", to: id, type: d.item, amount: d.quantity, at });
  });
}
export function hit(
  r: Run,
  a: Actor,
  b: Actor,
  power: number,
  type: string,
  category: "physical" | "special" = "physical",
  cast?: number,
  basic = false,
) {
  if (b.hp <= 0 || contained(r, b)) return;
  if (b.invulnerable > 0) {
    // Passar ileso por um golpe de verdade é diferente de esquivar no vazio.
    if (b.team === "party" && a.team === "wild" && r.tick - (b.evadedAt ?? -99) > 30) {
      b.evadedAt = r.tick;
      tally(r, b, "evades");
      emit(r, { kind: "evade", to: b.id, at: { x: b.x, z: b.z } });
    }
    return;
  }
  const attacker = species(a.species),
    defender = species(b.species);
  let mult = 1;
  const rel = typeChart[type];
  if (rel)
    for (const v of defender?.types || []) {
      if (rel.no_damage_to?.includes(v)) mult = 0;
      else if (rel.double_damage_to?.includes(v)) mult *= 2;
      else if (rel.half_damage_to?.includes(v)) mult *= 0.5;
    }
  // Contra a equipe ninguém é imune: um tipo não pode anular uma região inteira.
  // O golpe básico também sempre fere: sem isso, um fantasma só poderia ser vencido na recarga da técnica.
  if ((b.team === "party" || basic) && mult === 0) mult = 0.5;
  const atk = category === "special" ? attacker?.stats["special-attack"] || 55 : attacker?.stats.attack || 55;
  const def = category === "special" ? defender?.stats["special-defense"] || 50 : defender?.stats.defense || 50;
  // Ordem: atributos, passivas da equipe, efeitos temporários, tipo. Um arredondamento só, no fim.
  const mine = a.team === "party" ? passiveOf(a.species) : undefined,
    theirs = b.team === "party" ? passiveOf(b.species) : undefined;
  const passive = (mine?.fury && a.hp <= a.maxHp / 2 ? mine.fury : 1) * (theirs?.taken ?? 1);
  const scaled = power * (0.55 + atk / (atk + def + 25)) * passive * modOf(a, "dealt") * modOf(b, "taken");
  wound(r, b, mult === 0 ? 0 : Math.max(1, Math.round(scaled * mult)), { from: a.id, type, mult, cast });
}

/** Empurra ou avança em passos curtos, respeitando colisão e água. */
const shove = (r: Run, a: Actor, dir: Point, meters: number) =>
  moveActor(r.world, a, { x: dir.x * meters * 60, z: dir.z * meters * 60 }, 1 / 60);

export const powerOf = (r: Run, a: Actor) => r.power + (a.power || 0);
export const rangeBonusOf = (r: Run, a: Actor) => Math.min(4, (r.rangeBonus || 0) + (a.rangeBonus || 0));
export const speedOf = (r: Run, a: Actor, base: number) =>
  (base + (r.speedBonus || 0) + (a.speedBonus || 0)) * (passiveOf(a.species).speed || 1) * modOf(a, "speed");

/** Recarga e alcance da técnica equipada, já com a passiva. Mesmos números para o núcleo e para o HUD. */
export function techniqueOf(a: Pick<Actor, "species" | "move" | "gear">) {
  const move = technique(a.species, a.move),
    p = passiveOf(a.species);
  return {
    ...move,
    cooldown: move.cooldown * (p.recharge?.type === move.type ? p.recharge.factor : 1),
    range: move.range + (p.reach?.type === move.type ? p.reach.meters : 0) + (gearOf(a.gear)?.reach || 0),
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
  if (skill) a.skillCd = techniqueOf(a).cooldown * modOf(a, "recharge");
  else a.cooldown = getAttackProfile(a.species).basicCooldown * modOf(a, "recharge");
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

/** Efeito que o golpe de um selvagem pode deixar. */
export function afflict(r: Run, a: Actor, b: Actor) {
  const i = foeOf(a.species, a.boss).inflicts;
  if (i && random(r) < i.chance) applyEffect(r, b, i.effect, a.id, i.seconds);
}

/** Consequências de um golpe da equipe que encostou no alvo. */
function land(r: Run, a: Actor, b: Actor, m: { type: string; category: "physical" | "special"; power: number; skill: boolean; cast: number }) {
  const before = b.hp;
  hit(r, a, b, m.power, m.type, m.category, m.cast, !m.skill && a.team === "party");
  if (a.team === "wild" && b.hp > 0 && b.hp < before) afflict(r, a, b);
  if (!m.skill || a.team !== "party" || b.hp >= before) return;
  const tech = techniqueOf(a),
    passive = passiveOf(a.species);
  if (b.hp > 0) {
    if (tech.push && !b.boss) shove(r, b, unit({ x: b.x - a.x, z: b.z - a.z }), tech.push);
    if (tech.status && random(r) < tech.status.chance) {
      applyEffect(r, b, tech.status.kind, a.id, tech.status.seconds * (tech.status.kind === "burn" ? passive.burn || 1 : 1));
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

/** Áreas marcadas: avisam, explodem no tick prometido e só ferem a equipe. */
export function advanceBlasts(r: Run) {
  if (!r.blasts?.length) return;
  r.blasts = r.blasts.filter((x) => {
    if (r.tick < x.at) return true;
    emit(r, { kind: "blast", at: { x: x.x, z: x.z }, type: x.type, amount: x.r });
    const a = r.actors.find((v) => v.id === x.from);
    for (const b of r.actors) {
      if (b.team !== "party" || b.hp <= 0 || distance(b, x) > x.r + 0.15) continue;
      if (a) hit(r, a, b, x.power, x.type, "special");
      else if (b.invulnerable <= 0) wound(r, b, Math.round(x.power * modOf(b, "taken")), { type: x.type });
    }
    return false;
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
