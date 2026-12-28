import { bulkOf, foeOf, foeScale, riskOf } from "../../game-content/src/foes";
import { species } from "../../game-content/src/index";
import { ASSIST, afflict, contained, hit } from "./combat";
import { modOf, stunned } from "./effects";
import { moveActor, sees, stepToward } from "./movement";
import { distance, emit, nextId, random, unit, type Actor, type Mind, type Point, type Run } from "./types";

const SIGHT = 9,
  HEARING = 4,
  ALERT_TICKS = 26;
const enraged = (a: Actor) => !!a.boss && a.hp < a.maxHp / 2;
/** Fora da expedição não há exploração: todos já chegam caçando. */
const relentless = (r: Run) => !!r.mode && r.mode !== "expedition";

function walk(r: Run, a: Actor, to: Point, speed: number, dt: number) {
  const mind = a.mind!;
  if (!mind.way || r.tick >= (mind.wayUntil || 0) || distance(a, mind.way) < 0.4) {
    mind.way = { ...stepToward(r.world, a, to) };
    mind.wayUntil = r.tick + 12;
  }
  let sx = 0,
    sz = 0;
  for (const other of r.actors) {
    if (other.id === a.id || other.hp <= 0 || other.team !== "wild") continue;
    const dx = a.x - other.x,
      dz = a.z - other.z,
      dd = Math.hypot(dx, dz);
    if (dd > 0.01 && dd < 1.35) {
      sx += (dx / dd) * (1.35 - dd);
      sz += (dz / dd) * (1.35 - dd);
    }
  }
  const w = unit({ x: mind.way.x - a.x, z: mind.way.z - a.z }),
    v = unit({ x: w.x + sx * 0.9, z: w.z + sz * 0.9 });
  if (!v.x && !v.z) return;
  a.facing = v;
  a.state = "move";
  const pace = speed * modOf(a, "speed");
  moveActor(r.world, a, { x: v.x * pace, z: v.z * pace }, dt);
}

function rouse(r: Run, a: Actor) {
  const mind = a.mind!;
  if (mind.mode !== "idle" && mind.mode !== "return") return;
  Object.assign(mind, { mode: "alert", until: r.tick + ALERT_TICKS, way: undefined });
  emit(r, { kind: "alert", from: a.id, at: { x: a.x, z: a.z } });
}

function telegraph(r: Run, a: Actor, kind: "slam" | "shot" | "charge" | "fan", target: Point, reach: number, full: number) {
  const dir = unit({ x: target.x - a.x, z: target.z - a.z });
  if (r.assist) full *= ASSIST.warning;
  if (!a.boss) r.strikeAt = r.tick + STAGGER;
  a.attack = { kind, dir, reach, full };
  a.windup = full;
  a.facing = dir;
  emit(r, {
    kind: "warning",
    from: a.id,
    type: kind,
    amount: reach,
    at: { x: a.x, z: a.z },
    ...(kind === "slam" ? {} : { toAt: { x: a.x + dir.x * reach, z: a.z + dir.z * reach } }),
  });
}

/** Abertura do leque de um chefe que luta à distância. */
export const FAN = [-0.42, 0, 0.42];
function smite(r: Run, a: Actor, t: Actor, power: number, type: string) {
  const before = t.hp;
  hit(r, a, t, power, type);
  if (t.hp > 0 && t.hp < before) afflict(r, a, t);
}

function unleash(r: Run, a: Actor, party: Actor[], power: number) {
  const p = foeOf(a.species, a.boss),
    { kind, dir, reach } = a.attack || { kind: "slam" as const, dir: a.facing, reach: p.reach };
  delete a.attack;
  a.attackCd = p.cooldown;
  if (kind === "slam") for (const t of party) if (t.hp > 0 && distance(a, t) <= reach + 0.15) smite(r, a, t, power, p.type);
  if (kind === "charge") a.charge = { dir, left: reach, hit: [] };
  if (kind === "shot" || kind === "fan") {
    const cast = nextId(r);
    emit(r, { kind: "spit", from: a.id, at: { x: a.x, z: a.z }, type: p.type, cast });
    for (const turn of kind === "fan" ? FAN : [0]) {
      const c = Math.cos(turn),
        s = Math.sin(turn);
      (r.shots ??= []).push({ id: nextId(r), from: a.id, team: "wild", x: a.x, z: a.z, dir: { x: dir.x * c - dir.z * s, z: dir.x * s + dir.z * c }, speed: 8.5, left: reach + 3, type: p.type, power: kind === "fan" ? power * 0.8 : power, category: "special", skill: false, cast });
    }
  }
}

/** Folga entre dois avisos de selvagens comuns, para dar tempo de ler cada um. */
const STAGGER = 16;
/** Vez de atacar: poucos avisos ao mesmo tempo, menos ainda com um guardião na luta. Mais participantes, mais vezes. */
function mayStrike(r: Run, a: Actor) {
  if (a.boss) return true;
  if (r.tick < (r.strikeAt || 0)) return false;
  const foes = r.actors.filter((v) => v.team === "wild" && v.hp > 0),
    crew = r.coop ? r.actors.filter((v) => v.team === "party" && v.hp > 0).length : 1,
    limit = (foes.some((v) => v.boss && v.mind?.mode === "hunt") ? 1 : 2) + Math.floor((crew - 1) / 2);
  return foes.filter((v) => !v.boss && (v.windup > 0 || v.charge)).length < limit;
}

/** Um selvagem por tick: percebe, avisa, persegue contornando obstáculos, ataca com aviso e desiste longe de casa. */
export function foeStep(r: Run, a: Actor, party: Actor[], dt: number) {
  if (contained(r, a)) return;
  if (stunned(a)) {
    // Atordoar interrompe o golpe em preparação.
    a.windup = 0;
    delete a.attack;
    delete a.charge;
    return;
  }
  const p = foeOf(a.species, a.boss),
    power = p.damage * foeScale(riskOf(r.world.layout)).damage;
  if (a.charge) {
    const c = a.charge,
      before = { x: a.x, z: a.z },
      len = Math.min(c.left, 13 * dt);
    moveActor(r.world, a, { x: (c.dir.x * len) / dt, z: (c.dir.z * len) / dt }, dt);
    a.state = "move";
    c.left -= len;
    for (const t of party)
      if (t.hp > 0 && !c.hit.includes(t.id) && distance(a, t) < (a.boss ? 1.5 : 1.1)) {
        c.hit.push(t.id);
        smite(r, a, t, power, p.type);
      }
    if (c.left <= 0.01 || distance(a, before) < len * 0.4) delete a.charge;
    return;
  }
  if (a.windup > 0) {
    // O aviso é um compromisso: sai no tempo mostrado, e quem deixou a área não é atingido.
    a.windup -= dt;
    if (a.windup <= 0) {
      a.windup = 0;
      unleash(r, a, party, power);
    }
    return;
  }
  const target = party.filter((t) => t.hp > 0).sort((t, u) => distance(t, a) - distance(u, a))[0];
  if (!target) return;
  const mind: Mind = (a.mind ??= { mode: relentless(r) ? "hunt" : "idle", home: { x: a.x, z: a.z }, until: 0 }),
    d = distance(a, target);
  if (mind.mode === "idle" || mind.mode === "return") {
    if (a.hp < a.maxHp && a.boss) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.08 * dt);
    if ((d < HEARING || (d < SIGHT && sees(r.world, a, target))) && distance(target, mind.home) < 20) {
      rouse(r, a);
      for (const b of r.actors) if (b.team === "wild" && b !== a && b.hp > 0 && b.mind && distance(a, b) < 5) rouse(r, b);
      return;
    }
    if (mind.mode === "return") {
      if (distance(a, mind.home) < 1.2) Object.assign(mind, { mode: "idle", until: r.tick + 60, way: undefined });
      else walk(r, a, mind.home, 2.6, dt);
      return;
    }
    if (a.boss) return;
    if (r.tick < mind.until) return;
    // Ronda curta em volta de casa, com pausas.
    if (!mind.way) {
      const at = random(r) * Math.PI * 2,
        far = 1.5 + random(r) * 2;
      mind.way = { x: mind.home.x + Math.cos(at) * far, z: mind.home.z + Math.sin(at) * far };
      mind.wayUntil = r.tick + 150;
    }
    if (distance(a, mind.way) < 0.4 || r.tick >= (mind.wayUntil || 0)) {
      mind.way = undefined;
      mind.until = r.tick + 60 + Math.floor(random(r) * 120);
      return;
    }
    const v = unit({ x: mind.way.x - a.x, z: mind.way.z - a.z });
    a.facing = v;
    a.state = "move";
    moveActor(r.world, a, { x: v.x * 1.2, z: v.z * 1.2 }, dt);
    return;
  }
  if (mind.mode === "alert") {
    a.facing = unit({ x: target.x - a.x, z: target.z - a.z });
    if (r.tick >= mind.until) mind.mode = "hunt";
    return;
  }
  // Chefe de incursão não volta para casa com a equipe por perto: sem vai e vem na porta, sem cura de graça.
  const roams = a.encounterId === "venture-boss" ? d > 26 : d > 17 || distance(a, mind.home) > (a.boss ? 15 : 27);
  if (!relentless(r) && roams) {
    Object.assign(mind, { mode: "return", way: undefined });
    return;
  }
  const rage = enraged(a),
    ready = a.attackCd === 0 && mayStrike(r, a),
    clear = d < 9 && sees(r.world, a, target);
  if (p.style === "guardian") {
    const reach = rage ? 3.5 : p.reach;
    if (d < reach) {
      if (ready) telegraph(r, a, "slam", target, reach, rage ? 0.45 : p.windup);
      return;
    }
    // Em fúria, chefes de incursão também marcam o chão sob a equipe.
    if (rage && a.encounterId === "venture-boss" && r.tick >= (a.blastAt || 0)) {
      a.blastAt = r.tick + 210;
      for (const t of party) if (t.hp > 0 && distance(a, t) < 14) (r.blasts ??= []).push({ id: nextId(r), x: t.x, z: t.z, r: 1.7, start: r.tick, at: r.tick + 66, power: power * 0.9, type: p.type, from: a.id });
    }
    const st = species(a.species)?.stats,
      caster = a.encounterId === "venture-boss" && !!st && st["special-attack"] > st.attack;
    if (caster && clear && ready && a.skillCd === 0 && d > 3) {
      a.skillCd = rage ? 2.8 : 4;
      telegraph(r, a, "fan", target, 8, 0.8);
      return;
    }
    // Longe, investe: ficar rodando fora do alcance deixa de ser seguro.
    if (clear && ready && a.skillCd === 0 && d > 3.6 && d < 8) {
      a.skillCd = rage ? 4 : 6.5;
      telegraph(r, a, "charge", target, Math.min(8, d + 2), 0.8);
      return;
    }
    return walk(r, a, target, rage ? 3.3 : p.speed, dt);
  }
  if (p.style === "brawler") {
    if (d < p.reach) {
      if (ready) telegraph(r, a, "slam", target, p.reach, p.windup);
      return;
    }
    return walk(r, a, target, p.speed, dt);
  }
  if (clear && d <= p.reach) {
    if (ready) return telegraph(r, a, p.style === "archer" ? "shot" : "charge", target, p.style === "archer" ? p.reach : Math.min(p.reach + 1, d + 1.6), p.windup);
    // Recarregando, mantém distância; encurralado, fica e espera.
    if (d < 3.4) {
      const away = unit({ x: a.x - target.x, z: a.z - target.z });
      a.state = "move";
      moveActor(r.world, a, { x: away.x * p.speed * 0.8, z: away.z * p.speed * 0.8 }, dt);
    }
    a.facing = unit({ x: target.x - a.x, z: target.z - a.z });
    return;
  }
  walk(r, a, target, p.speed, dt);
}

/** Vida conforme o risco da região; guardiões crescem com o tamanho do grupo. */
export function toughen(r: Run, a: Actor) {
  const crew = r.coop ? r.actors.filter((v) => v.team === "party").length : 1;
  a.maxHp = Math.round(a.maxHp * foeScale(riskOf(r.world.layout)).hp * (a.boss ? 1 : bulkOf(a.species)) * (a.boss ? 1 + 0.6 * (crew - 1) : 1));
  a.hp = a.maxHp;
}
