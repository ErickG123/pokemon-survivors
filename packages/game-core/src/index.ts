import { evolution, species as speciesOf } from "../../game-content/src/index";
import { dodgeProfile, getAttackProfile } from "../../game-content/src/progression-v6";
import { canLearn } from "../../game-content/src/moves";
import { campaignMissions } from "../../game-content/src/campaign";
import { castFor } from "../../game-content/src/encounters";
import { riskOf } from "../../game-content/src/foes";
import { item } from "../../game-content/src/items";
import { missionProblem, modeProblem, regionProblem, ventureFor, ventureProblem, worldByLayout } from "../../game-content/src/worlds";
import type { Supplies } from "../../contracts/src/progress";
import { factsOf, lootRoll, stash, useItem } from "./bag";
import { advanceEffects, stunned } from "./effects";
import { advanceVenture, beginVenture, rally, rewardVenture, ventureDone } from "./ventures";
import { advanceActions, advanceBlasts, advanceShots, cancelAction, contained, offer, rangeBonusOf, speedOf, strike, wound } from "./combat";
import { advanceCaptures, requestCapture } from "./capture";
import { foeStep } from "./foes";
import { advanceGrass, advanceLines, poiNear, usePoi } from "./pois";
import { spawnExclusive, spawnNormal } from "./encounters";
import { clearLine, moveActor, openSpot, prepareWorld, sees } from "./movement";
import {
  DT,
  distance,
  emit,
  makeActor,
  nextId,
  ownerOf,
  random,
  tally,
  unit,
  type Actor,
  type Command,
  type Mode,
  type Point,
  type Run,
  type RunResult,
  type Upgrade,
  type World,
} from "./types";

export {
  DT,
  distance,
  random,
  upgradeLabels,
  type Actor,
  type Collider,
  type Command,
  type Event,
  type Mode,
  type Offer,
  type Poi,
  type Point,
  type Run,
  type RunResult,
  type Upgrade,
  type World,
} from "./types";
export { moveActor, nextWaypoint, openSpot, route, sees, walkable } from "./movement";
export { environment, spawnNormal } from "./encounters";
export { CAPTURE_RANGE, CAPTURE_TICKS, captureBlocker, captureChance, captureCheck, captureTarget } from "./capture";
export { poiNear, SAMPLE_XP } from "./pois";
export {
  contained,
  reroll,
  techniqueOf,
} from "./combat";
export { groundAt } from "./grounding";
export { BELT_SLOTS, beltOf, factsOf, lootFor, lootRoll, takeHome, useProblem } from "./bag";
export { applyEffect, clearEffects, hasEffect, modOf } from "./effects";
export { openGates, stageOf, ventureDone, ventureOf } from "./ventures";
export { FAN } from "./foes";

/** Pode ir a campo quem tem dados e sprite no elenco. */
const fielded = (id: number) => !!speciesOf(id);
/** Níveis da saída em que a equipe evolui, uma forma por vez. */
export const FIELD_EVOLUTION = [3, 6];

export function createRun(
  world: World,
  team: number[],
  contract: Run["contract"] = "research",
  mode?: Mode,
  cooperative = false,
  salt = 0,
  venture = false,
): Run {
  if (
    cooperative
      ? team.length < 2 ||
        team.length > 4 ||
        team.some((id) => !fielded(id))
      : !team.length ||
        team.length > 3 ||
        new Set(team).size !== team.length ||
        team.some((id) => !fielded(id))
  )
    throw new Error("Equipe inválida");
  prepareWorld(world);
  const r: Run = {
    ...(mode ? { mode } : {}),
    ...(cooperative ? { coop: true } : {}),
    contentVersion: 1,
    id: "run-" + world.seed + "-" + Date.now(),
    tick: 0,
    // O sal muda fauna, ofertas e recompensas a cada saída, sem mexer no mapa.
    rng: (world.seed ^ Math.imul(salt, 2654435761)) >>> 0,
    lootSeed: Math.imul(world.seed ^ salt, 2654435761) >>> 0,
    world,
    actors: team.map((id, i) =>
      makeActor(i + 1, id, "party", {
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
  const cast = castFor(world.biome || "", riskOf(world.layout), lootRoll(r, "cast"));
  if (cast.length) r.cast = cast;
  if (!venture && (!mode || mode === "expedition")) {
    spawnExclusive(
      r,
      "ruin-guardian",
      openSpot(world, { x: world.objective.x, z: world.objective.z + 1.6 }),
      "objective",
      "objective",
      true,
    );
    for (let i = 0; i < 5; i++)
      spawnNormal(r, {
        x: world.objective.x + (i - 2) * 3,
        z: world.objective.z + 6,
      });
  }
  return r;
}

export function finish(r: Run, outcome: RunResult["outcome"]) {
  if (r.result) return r.result;
  r.phase = "result";
  // Tentativa em aberto quando a saída termina expira: a esfera já foi gasta e nada é registrado.
  r.attempts = [];
  r.shots = [];
  r.blasts = [];
  if (outcome === "success") rewardVenture(r, r.actors.filter((a) => a.team === "party"));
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
    ...(r.mode ? { mode: r.mode } : {}),
    ...(r.missionId ? { missionId: r.missionId } : {}),
    ...(r.venture && outcome === "success" ? { venture: r.venture.id } : {}),
    ...(r.coop ? { coop: true } : { facts: factsOf(r) }),
    team: r.crew || r.actors.filter((a) => a.team === "party").map((a) => a.species),
    ...(!r.coop && r.supplies?.[0]?.research_tonic ? { tonic: true } : {}),
  };
  return r.result;
}

/** Aplica uma melhoria à equipe toda (jogo local) ou a um participante (cooperação). */
function boost(r: Run, to: Run | Actor, choice: Upgrade, healed: Actor[]) {
  to.upgrades = { ...to.upgrades, [choice]: (to.upgrades?.[choice] || 0) + 1 };
  if (choice === "power") to.power = (to.power || 0) + 3;
  if (choice === "range") to.rangeBonus = (to.rangeBonus || 0) + 1;
  if (choice === "speed") to.speedBonus = (to.speedBonus || 0) + 0.3;
  if (choice === "heal") for (const a of healed) a.hp = Math.min(a.maxHp, a.hp + 25);
}

/** Sobe o nível da saída; em `FIELD_EVOLUTION` a equipe evolui. O evento pertence ao próximo tick para não ser engolido pela apresentação. */
function levelUp(r: Run) {
  r.level++;
  if (!FIELD_EVOLUTION.includes(r.level)) return;
  for (const a of r.actors) {
    if (a.team !== "party" || a.hp <= 0 || !evolution[a.species]) continue;
    a.species = evolution[a.species];
    const ratio = a.hp / a.maxHp;
    a.maxHp += 12;
    a.hp = Math.round(a.maxHp * ratio);
    if (!(r.evolved ??= []).includes(a.species)) r.evolved.push(a.species);
    tally(r, a, "evolutions");
    r.events.push({
      tick: r.tick + 1,
      kind: "evolve",
      from: a.id,
      amount: a.species,
      at: { x: a.x, z: a.z },
    });
  }
}

/** Prazo para escolher a melhoria em cooperação; depois vale a primeira opção. */
export const OFFER_TICKS = 20 * 60;
function resolveOffers(r: Run, party: Actor[], remote: Record<number, Command>) {
  for (const a of party) {
    const next = a.offers?.[0],
      c = remote[a.id];
    if (!next) continue;
    const picked = c?.offer === next.id && c.upgrade !== undefined ? next.options[c.upgrade] : undefined,
      choice = picked || (r.tick >= next.until ? next.options[0] : undefined);
    if (!choice) continue;
    boost(r, a, choice, a.hp > 0 ? [a] : []);
    a.offers = a.offers!.slice(1);
    emit(r, { kind: "upgrade", to: a.id, type: choice, amount: picked ? 1 : 0 });
  }
}

/** A relíquia não responde: há um guardião de pé nesta missão. */
export const sealed = (r: Run) => (!!r.venture && !ventureDone(r)) || !!r.guarded && r.actors.some((a) => a.boss && a.team === "wild" && a.hp > 0);

export function step(r: Run, c: Command, remote?: Record<number, Command>) {
  if (r.phase === "result" || (r.choices && c.upgrade === undefined)) return;
  if (r.choices && c.upgrade !== undefined) {
    const choice = r.offers?.[c.upgrade];
    if (!choice) return;
    boost(r, r, choice, r.actors.filter((a) => a.team === "party" && a.hp > 0));
    levelUp(r);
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
    ] as const)
      a[k] = Math.max(0, a[k] - dt);
    if (a.useCd) a.useCd = Math.max(0, a.useCd - dt);
    if (a.hp > 0) a.state = "idle";
    advanceEffects(r, a, (b, amount, effect, from) => wound(r, b, amount, { from, type: effect === "burn" ? "fire" : effect }));
  }
  const party = r.actors.filter((a) => a.team === "party");
  if (remote) resolveOffers(r, party, remote);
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
    if (player.hp > 0 && c.use) useItem(r, player, c.use);
    if (player.hp > 0 && !stunned(player)) {
      const dir = unit(c.move);
      if ((player.dodgeTime || 0) > 0 && player.dodgeDir) {
        player.dodgeTime = Math.max(0, (player.dodgeTime || 0) - dt);
        if (player.dodgeTime < 1e-6) player.dodgeTime = 0;
        player.state = "move";
        moveActor(
          r.world,
          player,
          {
            x: player.dodgeDir.x * dodgeProfile.speed,
            z: player.dodgeDir.z * dodgeProfile.speed,
          },
          dt,
        );
        if (r.tick % 3 === 0) {
          emit(r, {
            kind: "dodge",
            from: player.id,
            at: { x: player.x, z: player.z },
            type: "dodge",
          });
        }
      } else if (dir.x || dir.z) {
        if (!player.action) player.facing = dir;
        player.state = "move";
        moveActor(
          r.world,
          player,
          {
            // Preparar uma técnica pesa no passo; o golpe básico quase não.
            x: dir.x * speedOf(r, player, 5) * (player.action?.skill ? 0.55 : 1),
            z: dir.z * speedOf(r, player, 5) * (player.action?.skill ? 0.55 : 1),
          },
          dt,
        );
      }
      if (c.dodge && player.dodgeCd === 0) {
        const d = dir.x || dir.z ? dir : player.facing;
        cancelAction(player);
        player.dodgeDir = d;
        player.dodgeTime = dodgeProfile.durationSeconds;
        player.dodgeCd = dodgeProfile.cooldownSeconds;
        player.invulnerable = dodgeProfile.invulnerableSeconds;
        moveActor(
          r.world,
          player,
          { x: d.x * dodgeProfile.speed, z: d.z * dodgeProfile.speed },
          dt,
        );
        emit(r, {
          kind: "dodge",
          from: player.id,
          at: { x: player.x, z: player.z },
          type: "dodge",
        });
      }
      if (c.attack && player.cooldown === 0) {
        strike(r, player, c.aim, false);
      } else if (c.autoAttack && player.cooldown === 0) {
        const atkProf = getAttackProfile(player.species);
        const autoRange = atkProf.autoRange + rangeBonusOf(r, player);
        const autoTarget = r.actors
          .filter(
            (a) =>
              a.team === "wild" &&
              a.hp > 0 &&
              !contained(r, a) &&
              distance(a, player) <= autoRange &&
              sees(r.world, player, a),
          )
          .sort((a, b) => distance(a, player) - distance(b, player))[0];
        if (autoTarget) {
          strike(r, player, autoTarget, false);
        }
      }
      if (c.skill && player.skillCd === 0) strike(r, player, c.aim, true);
      if (c.capture) requestCapture(r, player);
      if (r.drops?.length) {
        const remaining: NonNullable<Run["drops"]> = [];
        for (const d of r.drops) {
          if (distance(d, player) <= 1.8) {
            stash(r, player, { item: d.itemId, quantity: d.quantity || 1 });
            emit(r, { kind: "pickup", from: player.id, to: d.id, type: d.itemId, amount: d.quantity || 1, at: { x: d.x, z: d.z } });
          } else {
            remaining.push(d);
          }
        }
        r.drops = remaining;
      }
      const expedition = !r.mode || r.mode === "expedition",
        poi = c.interact ? poiNear(r, player) : undefined;
      if (poi) usePoi(r, player, poi);
      if (
        c.interact &&
        !poi &&
        expedition &&
        distance(player, r.world.objective) < 3 &&
        r.contract === "research" &&
        r.progress === 0
      ) {
        if (sealed(r)) emit(r, { kind: "sealed", from: player.id });
        else {
          r.progress = 1;
          r.xp += 15;
          emit(r, { kind: "objective" });
        }
      }
      const ready =
        r.contract === "research" ? r.progress >= 1 : r.defeated >= 5;
      // Só a expedição extrai: Defesa e Guardiões terminam pelas próprias regras.
      if (
        c.interact &&
        !poi &&
        expedition &&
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
  const trail = (r.trail ??= []);
  if (!trail.length || distance(trail[trail.length - 1], player) > 0.8) {
    trail.push({ x: player.x, z: player.z });
    if (trail.length > 24) trail.shift();
  }
  for (const a of party) {
    if (a === player || remote?.[a.id] || a.hp <= 0) continue;
    followLeader(r, a, player, party.indexOf(a) % 2 === 0 ? 1 : -1);
    const target = r.actors.find(
      (b) =>
        b.team === "wild" &&
        b.hp > 0 &&
        !contained(r, b) &&
        distance(a, b) < 4 &&
        sees(r.world, a, b),
    );
    if (target && a.cooldown === 0) strike(r, a, target, false);
  }
  advanceActions(r);
  advanceShots(r, dt);
  advanceBlasts(r);
  advanceLines(r);
  advanceGrass(r, controls.map((v) => v.player));
  rockfall(r, party);
  for (const a of r.actors) if (a.team === "wild" && a.hp > 0) foeStep(r, a, party, dt);
  advanceCaptures(r);
  advanceVenture(r, party);
  if (r.tick % 10 === 0) notice(r, party);
  if (!player.hp) {
    const i = party.findIndex((a) => a.hp > 0);
    if (i >= 0) {
      r.active = i;
      r.swapCd = 5;
    } else if (!rally(r, party)) finish(r, "defeat");
  }
  if (r.contract === "defense" && r.defeated >= 5) r.progress = 5;
  r.spawnCd -= dt;
  if (
    r.mode !== "training" &&
    r.mode !== "bossrush" &&
    !r.world.indoor &&
    r.spawnCd <= 0 &&
    r.actors.filter((a) => a.team === "wild" && a.hp > 0).length < 12
  ) {
    const a = random(r) * Math.PI * 2;
    const p = {
      x: player.x + Math.cos(a) * 13,
      z: player.z + Math.sin(a) * 13,
    };
    // Entrada e círculo de extração são seguros; quem chega depois vem na direção da equipe.
    const calm = !r.mode && (distance(p, r.world.exit) < 7 || distance(p, r.world.spawn) < 7);
    if (!calm && spawnNormal(r, p)) {
      const born = r.actors[r.actors.length - 1];
      if (!r.mode) born.mind = { mode: "return", home: { x: player.x, z: player.z }, until: 0 };
      r.spawnCd = Math.max(2, 8 - r.tick / 1800);
    } else r.spawnCd = 1;
  }
  if (r.mode === "training") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0))
      spawnExclusive(
        r,
        "training-target",
        { x: player.x, z: player.z - 6 },
        "training",
        "practice",
        true,
      );
    r.xp = 0;
    r.choices = false;
  } else if (r.mode === "bossrush") {
    if (!r.actors.some((a) => a.team === "wild" && a.hp > 0)) {
      if ((r.wave || 1) >= 3) finish(r, "success");
      else {
        // A onda só conta quando o guardião nasce: com alguém em cima do ponto, ele surge ao lado.
        const { x, z } = r.world.spawn;
        const born = [0, 3, -3, 5, -5].some((dx) =>
          spawnExclusive(r, "guardian-trial", { x: x + dx, z: z - 8 }, "arena", "wave", true),
        );
        if (born) r.wave = (r.wave || 1) + 1;
      }
    }
  } else if (r.mode === "survivors" && r.tick >= 180 * 60) {
    finish(r, "success");
  }
  // A escolha de melhoria espera a captura terminar, para não cobrir o desfecho.
  const capturing = !!r.attempts?.length || r.actors.some((a) => contained(r, a));
  if (
    r.mode !== "training" &&
    r.xp >= r.level * 30 &&
    !r.choices &&
    !capturing
  ) {
    const options = r.coop ? [] : offer(r);
    if (r.coop) {
      for (const a of party) {
        const own = offer(r, a.upgrades);
        if (own.length)
          a.offers = [...(a.offers || []), { id: (r.offerSeq = (r.offerSeq || 0) + 1), options: own, until: r.tick + OFFER_TICKS }];
      }
      levelUp(r);
    } else if (options.length) {
      r.choices = true;
      r.offers = options;
      r.rerolls = 1;
    } else levelUp(r);
  }
  if (r.actors.length > 100)
    r.actors = r.actors.filter((a) => a.hp > 0 || a.team === "party");
}

/** Avistamento: perto e à vista. Cada criatura conta uma vez por participante. */
function notice(r: Run, party: Actor[]) {
  if (r.mode === "training") return;
  for (const w of r.actors) {
    if (w.team !== "wild" || w.hp <= 0) continue;
    for (const a of party) {
      const own = ownerOf(r, a);
      if (a.hp <= 0 || w.noticed?.includes(own) || distance(a, w) > 9 || !sees(r.world, a, w)) continue;
      (w.noticed ??= []).push(own);
      const seen = ((r.sightings ??= {})[own] ??= {});
      seen[w.species] = (seen[w.species] || 0) + 1;
    }
  }
}
/** Teto instável: de tempos em tempos um bloco cai perto de quem está sob ele, sempre com aviso. */
function rockfall(r: Run, party: Actor[]) {
  if (!r.world.hazards?.length || r.tick < (r.hazardAt ??= 300)) return;
  r.hazardAt = r.tick + 130 + Math.floor(random(r) * 90);
  for (const a of party) {
    if (a.hp <= 0 || !r.world.hazards.some((h) => distance(a, h) < h.r)) continue;
    const t = random(r) * Math.PI * 2,
      far = random(r) * 1.6;
    (r.blasts ??= []).push({ id: nextId(r), x: a.x + Math.cos(t) * far, z: a.z + Math.sin(t) * far, r: 1.35, start: r.tick, at: r.tick + 72, power: 12, type: "rock" });
    if (!r.coop) return;
  }
}

/** Slot em V atrás do líder; em corredores a formação estreita e, sem linha direta, segue o rastro. */
function followLeader(r: Run, a: Actor, player: Actor, side: number) {
  const trail = r.trail || [];
  // Rumo do percurso, não da mira: mirar parado não faz a formação girar em volta do líder.
  const from = trail[trail.length - 2] || trail[trail.length - 1];
  const f = from && distance(from, player) > 0.2 ? unit({ x: player.x - from.x, z: player.z - from.z }) : player.facing;
  const at = (back: number, lateral: number) => ({
    x: player.x - f.x * back + f.z * side * lateral,
    z: player.z - f.z * back - f.x * side * lateral,
  });
  const slot =
    [at(1.2, 1.7), at(1.5, 1.1), at(side > 0 ? 2 : 3.4, 0.3)].find((p) =>
      clearLine(r.world, player, p),
    ) || at(0, 0);
  let goal: Point | undefined = clearLine(r.world, a, slot) ? slot : undefined;
  for (let i = trail.length - 1; !goal && i >= 0; i--)
    if (clearLine(r.world, a, trail[i])) goal = trail[i];
  const gap = distance(a, player);
  if (gap > 16 && trail.length) {
    // Perdido de vista: reaparece no rastro, nunca através de um sólido.
    a.x = trail[0].x;
    a.z = trail[0].z;
    return;
  }
  goal ??= slot;
  const d = distance(a, goal);
  // Separação suave: ninguém fica empilhado sobre o líder ou sobre outro companheiro.
  let sx = 0,
    sz = 0;
  for (const b of r.actors) {
    if (b === a || b.team !== "party" || b.hp <= 0) continue;
    const near = distance(a, b);
    if (near > 0.01 && near < 1.35) {
      sx += ((a.x - b.x) / near) * (1.35 - near) * 2;
      sz += ((a.z - b.z) / near) * (1.35 - near) * 2;
    }
  }
  const crowded = Math.hypot(sx, sz) > 0.15;
  if (d <= 0.25 && !crowded) return;
  const w = unit({ x: goal.x - a.x, z: goal.z - a.z });
  const pull = Math.min(1, d);
  const v = unit({ x: w.x * pull + sx, z: w.z * pull + sz });
  // Recupera terreno quando fica para trás; perto do lugar, desacelera sem deslizar.
  const speed = speedOf(r, a, gap > 5 || d > 3 ? 6.8 : d > 0.8 ? 5.4 : 4);
  moveActor(
    r.world,
    a,
    { x: v.x * speed, z: v.z * speed },
    crowded && d < 0.6 ? DT * 0.5 : Math.min(DT, Math.max(d, 0.04) / speed),
  );
  a.facing = v;
  a.state = "move";
}

/** Janela de eventos de cada snapshot online. O cliente guarda os anteriores com `mergeEvents`. */
const EVENT_WINDOW = 30;
/** O que viaja a cada snapshot: sem o mundo, sem a memória dos selvagens e só com eventos recentes. */
export const wire = (r: Run) => ({
  ...r,
  world: undefined,
  actors: r.actors.map((a) => ({ ...a, mind: undefined, noticed: undefined })),
  // Contagens de quem joga ficam no servidor até o resultado.
  facts: undefined,
  sightings: undefined,
  stirred: undefined,
  events: r.events.filter((e) => e.tick > r.tick - EVENT_WINDOW),
});
/** Junta a janela nova ao que já se viu; a parte coberta pela janela vem sempre do servidor. */
export const mergeEvents = (known: Run["events"], next: Pick<Run, "tick" | "events">) => [
  ...known.filter((e) => e.tick <= next.tick - EVENT_WINDOW && e.tick > next.tick - 180),
  ...next.events,
];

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
  return createRun(world, species, contract, undefined, true);
}

export function createMode(world: World, team: number[], mode: Mode, cooperative = false, salt = 0): Run {
  if (mode === "expedition") return createRun(world, team, "research", undefined, cooperative, salt);
  const r = createRun(world, team, "defense", mode, cooperative, salt);
  const point = { x: world.spawn.x, z: world.spawn.z - 8 };
  if (mode === "bossrush")
    spawnExclusive(r, "guardian-trial", point, "arena", "wave", true);
  else if (mode === "training")
    spawnExclusive(r, "training-target", point, "training", "practice", true);
  else spawnNormal(r, point);
  r.spawnCd = 1;
  r.wave = 1;
  return r;
}

export type Setup = {
  team: number[];
  mode?: Mode;
  contract?: Run["contract"];
  missionId?: string;
  /** Capítulos do jogador (no coop, do anfitrião). */
  flags?: string[];
  /** Técnica equipada de cada membro. */
  moves?: (string | undefined)[];
  /** Um conjunto para a equipe local; um por participante no coop. */
  supplies?: Supplies[];
  coop?: boolean;
  /** Evento escolhido. A incursão de um lugar é deduzida do mundo. */
  eventId?: string;
  /** Variação da saída: fauna e recompensas mudam, o mapa não. */
  salt?: number;
};
/** Partida: valida a combinação e grava nela missão, técnicas e mochila. Usada pelo jogo local e pelo servidor. */
export function createExpedition(world: World, s: Setup): Run {
  const mode = s.mode || "expedition",
    contract = mode === "expedition" ? s.contract || "research" : "defense";
  const quiet = modeProblem(world.biome, mode, contract);
  if (quiet) throw new Error(quiet);
  const place = worldByLayout(world.layout),
    flags = s.flags || [],
    closed = place && regionProblem(place, flags);
  if (closed) throw new Error(closed);
  const venture = ventureFor(place?.file, s.eventId);
  if (s.eventId) {
    const problem = ventureProblem(s.eventId, place?.file || "", flags, s.coop);
    if (problem) throw new Error(problem);
  }
  if (s.missionId) {
    const problem = missionProblem(s.missionId, { seed: world.seed, contract, mode }, s.flags || []);
    if (problem) throw new Error(problem);
  }
  const base =
    mode === "expedition"
      ? createRun(world, s.team, contract, undefined, s.coop, s.salt, !!venture)
      : createMode(world, s.team, mode, s.coop, s.salt);
  const r: Run = { ...base, ...(s.missionId ? { missionId: s.missionId } : {}), ...(campaignMissions.find((m) => m.id === s.missionId)?.guarded ? { guarded: true } : {}), crew: [...s.team], supplies: s.supplies || [] };
  const party = r.actors.filter((a) => a.team === "party");
  party.forEach((a, i) => {
    const move = s.moves?.[i];
    if (!move) return;
    if (!canLearn(a.species, move)) throw new Error("Técnica incompatível com a espécie");
    a.move = move;
  });
  r.supplies!.forEach((bag, i) => {
    r.balls += (bag.capture_orb_plus || 0) * 2;
    for (const a of s.coop ? [party[i]] : party) {
      a.maxHp += (bag.field_kit || 0) * 15;
      a.hp = a.maxHp;
    }
    const belt = Object.fromEntries(Object.entries(bag).filter(([id, n]) => item(id)?.use && n)) as Record<string, number>;
    if (Object.keys(belt).length) (r.belts ??= {})[i + 1] = belt;
    if (bag.clinic_prep) (s.coop ? party[i] : r).breath = 1;
  });
  if (venture) beginVenture(r, venture.id);
  return r;
}
