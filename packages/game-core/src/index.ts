import { evolution, playable, starters } from "../../game-content/src/index";
import { dodgeProfile, getAttackProfile } from "../../game-content/src/progression-v6";
import { contained, hit, offer, resolveCapture, strike } from "./combat";
import { spawnExclusive, spawnNormal } from "./encounters";
import { clearLine, moveActor } from "./movement";
import {
  DT,
  distance,
  emit,
  makeActor,
  random,
  unit,
  type Actor,
  type Command,
  type Mode,
  type Point,
  type Run,
  type RunResult,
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
  type Point,
  type Run,
  type RunResult,
  type Upgrade,
  type World,
} from "./types";
export { moveActor, nextWaypoint, route, walkable } from "./movement";
export { environment, spawnNormal } from "./encounters";
export {
  CAPTURE_TICKS,
  captureBlocker,
  captureTarget,
  contained,
  reroll,
} from "./combat";
export { groundAt } from "./grounding";

export function createRun(
  world: World,
  team: number[],
  contract: Run["contract"] = "research",
  mode?: Mode,
  cooperative = false,
): Run {
  if (
    cooperative
      ? team.length < 2 ||
        team.length > 4 ||
        team.some((id) => !starters.includes(id))
      : !team.length ||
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
    ...(mode ? { mode } : {}),
    contentVersion: 1,
    id: "run-" + world.seed + "-" + Date.now(),
    tick: 0,
    rng: world.seed >>> 0,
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
  if (!mode || mode === "expedition") {
    spawnExclusive(
      r,
      "ruin-guardian",
      world.objective,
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
          // A escolha não avança o tick; o evento pertence ao próximo para não ser engolido pela apresentação.
          r.events.push({
            tick: r.tick + 1,
            kind: "evolve",
            from: a.id,
            amount: a.species,
            at: { x: a.x, z: a.z },
          });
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
        const autoRange = atkProf.autoRange + Math.min(4, r.rangeBonus || 0);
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
              !contained(r, a) &&
              distance(a, player) <= autoRange,
          )
          .sort((a, b) => distance(a, player) - distance(b, player))[0];
        if (autoTarget) {
          strike(r, player, autoTarget, false);
        }
      }
      if (c.skill && player.skillCd === 0) strike(r, player, c.aim, true);
      if (c.capture) resolveCapture(r, player);
      if (r.drops?.length) {
        const remaining: NonNullable<Run["drops"]> = [];
        for (const d of r.drops) {
          if (distance(d, player) <= 1.8) {
            r.lootSatchel ??= {};
            r.lootSatchel[d.itemId] = (r.lootSatchel[d.itemId] || 0) + 1;
            emit(r, {
              kind: "pickup",
              to: d.id,
              type: d.itemId,
              at: { x: d.x, z: d.z },
            });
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
        b.team === "wild" && b.hp > 0 && !contained(r, b) && distance(a, b) < 4,
    );
    if (target && a.cooldown === 0) strike(r, a, target, false);
  }
  for (const a of r.actors.filter((a) => a.team === "wild" && a.hp > 0)) {
    if (contained(r, a)) continue;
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
      let sx = 0,
        sz = 0;
      for (const other of r.actors) {
        if (other.id === a.id || other.hp <= 0 || other.team !== "wild")
          continue;
        const dx = a.x - other.x,
          dz = a.z - other.z;
        const dd = Math.hypot(dx, dz);
        if (dd > 0.01 && dd < 1.35) {
          sx += (dx / dd) * (1.35 - dd);
          sz += (dz / dd) * (1.35 - dd);
        }
      }
      const v = unit({
        x: target.x - a.x + sx * 1.4,
        z: target.z - a.z + sz * 1.4,
      });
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
        r.wave = (r.wave || 1) + 1;
        spawnExclusive(
          r,
          "guardian-trial",
          { x: r.world.spawn.x, z: r.world.spawn.z - 8 },
          "arena",
          "wave",
          r.wave <= 3,
        );
      }
    }
  } else if (r.mode === "survivors" && r.tick >= 180 * 60) {
    finish(r, "success");
  }
  // A escolha de melhoria espera a captura terminar, para não cobrir o desfecho.
  const capturing = !!r.captureSuspend && r.tick < r.captureSuspend.untilTick;
  if (
    r.mode !== "training" &&
    r.xp >= r.level * 30 &&
    !r.choices &&
    !capturing
  ) {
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
  const speed = (gap > 5 || d > 3 ? 6.8 : d > 0.8 ? 5.4 : 4) + (r.speedBonus || 0);
  moveActor(
    r.world,
    a,
    { x: v.x * speed, z: v.z * speed },
    crowded && d < 0.6 ? DT * 0.5 : Math.min(DT, Math.max(d, 0.04) / speed),
  );
  a.facing = v;
  a.state = "move";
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

export function createMode(world: World, team: number[], mode: Mode): Run {
  if (mode === "expedition") return createRun(world, team, "research");
  const r = createRun(world, team, "defense", mode);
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
