import { describe, it, expect } from "vitest";
import {
  createRun,
  step,
  distance,
  type World,
} from "../packages/game-core/src/index";
import {
  newProfile,
  consolidate,
  type RunResult,
} from "../packages/contracts/src/index";
import worldData from "../apps/web/src/world.json";

const world = worldData as unknown as World;
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

describe("V6 P90A/B/C — Auto-ataque, Captura, Esquiva, Drops e Conquistas", () => {
  it("P90A: autoAttack ataca automaticamente alvo ao alcance e não gasta cooldown sem alvo", () => {
    const r = createRun(world, [906], "research");
    const player = r.actors[0];
    // No wild within 6m at spawn -> autoAttack does not fire
    step(r, { ...idle, autoAttack: true });
    expect(player.cooldown).toBe(0);

    // Move wild target within 4m -> autoAttack fires without attack=true
    const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    wild.x = player.x;
    wild.z = player.z - 3;
    const beforeHp = wild.hp;
    step(r, { ...idle, autoAttack: true });
    expect(player.cooldown).toBeGreaterThan(0);
    // O dano sai no fim da preparação, não no clique.
    expect(wild.hp).toBe(beforeHp);
    for (let i = 0; i < 4; i++) step(r, idle);
    expect(wild.hp).toBeLessThan(beforeHp);

    // With autoAttack=false, does not fire after cooldown expires
    for (let i = 0; i < 40; i++) step(r, { ...idle, autoAttack: false });
    const hpAfterWait = wild.hp;
    step(r, { ...idle, autoAttack: false });
    expect(wild.hp).toBe(hpAfterWait);
  });

  it("P90B: captura rejeita sem gastar esfera e captura alvo enfraquecido", () => {
    const r = createRun(world, [906], "research");
    const player = r.actors[0];
    const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    wild.x = player.x;
    wild.z = player.z - 2.5;

    // HP too high -> rejects without consuming ball
    step(r, { ...idle, capture: true });
    expect(r.balls).toBe(5);
    expect(r.events.find((e) => e.kind === "capture_reject")?.type).toBe("hp_alto");

    // Weaken below 35% -> deterministic capture succeeds
    wild.hp = Math.floor(wild.maxHp * 0.25);
    step(r, { ...idle, capture: true });
    expect(r.balls).toBe(4);
    expect(r.attempts).toMatchObject([{ by: player.id, target: wild.id }]);
    expect(r.pending).toEqual([]);
    for (let i = 0; i < 82; i++) step(r, idle);
    expect(r.pending).toContain(wild.species);
    expect(wild.hp).toBe(0);
    expect(r.attempts).toEqual([]);
  });

  it("P90C: esquiva executa dash suave em múltiplos ticks e respeita colisores", () => {
    const w: World = {
      ...world,
      colliders: [{ x: world.spawn.x, z: world.spawn.z - 2, r: 0.9, kind: "rock" }],
    };
    const r = createRun(w, [906], "research");
    const player = r.actors[0];
    const startZ = player.z;
    step(r, { ...idle, move: { x: 0, z: -1 }, dodge: true });
    expect(player.dodgeCd).toBe(2);
    expect(player.invulnerable).toBeGreaterThan(0);
    expect(player.dodgeTime).toBeGreaterThan(0);
    expect(r.events.some((e) => e.kind === "dodge" && !!e.at)).toBe(true);

    for (let i = 0; i < 15; i++) step(r, idle);
    expect(player.z).toBeLessThan(startZ);
    expect(distance(player, w.colliders[0])).toBeGreaterThanOrEqual(0.9);
  });

  it("P103B/P103D: consolida lootSatchel e conquistas por fatos reais", () => {
    const p = newProfile();
    const res: RunResult = {
      id: "run-v6-1",
      outcome: "success",
      ticks: 300,
      captured: [930],
      credits: 20,
      research: 10,
      damage: 50,
      defeated: 2,
      seed: 12345,
      contract: "research",
    };
    const next = consolidate(p, res, { capture_orb_plus: 2 });
    expect(next.inventory.capture_orb_plus).toBe(2);
    expect(next.achievements).toContain("first_expedition");
    expect(next.achievements).toContain("first_capture");
  });
});
