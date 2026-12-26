import { describe, it, expect } from "vitest";
import {
  createRun,
  step,
  finish,
  walkable,
  moveActor,
  route,
  FixedClock,
  random,
  snapshot,
  type World,
} from "../packages/game-core/src/index";
import {
  newProfile,
  consolidate,
  validateProfile,
} from "../packages/contracts/src/index";
import worldData from "../apps/web/src/world.json";
const world = worldData as unknown as World;
const cmd = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };
describe("simulação", () => {
  it("rejeita equipes inválidas", () => {
    expect(() => createRun(world, [])).toThrow();
    expect(() => createRun(world, [906, 906])).toThrow();
  });
  it("reproduz RNG e comandos", () => {
    const a = { rng: 42 },
      b = { rng: 42 };
    expect(Array.from({ length: 50 }, () => random(a))).toEqual(
      Array.from({ length: 50 }, () => random(b)),
    );
    const r = createRun(world, [906]);
    const s = snapshot(r);
    for (let i = 0; i < 120; i++) {
      step(r, { ...cmd, move: { x: 1, z: 0 } });
      step(s, { ...cmd, move: { x: 1, z: 0 } });
    }
    expect(r.actors).toEqual(s.actors);
    expect(r.rng).toBe(s.rng);
  });
  it("limita tempo acumulado e pausa", () => {
    const c = new FixedClock();
    let n = 0;
    c.advance(10, false, () => n++);
    expect(n).toBeLessThanOrEqual(6);
    c.advance(5, true, () => n++);
    expect(n).toBeLessThanOrEqual(6);
  });
  it("colide e desliza sem atravessar", () => {
    const w = { ...world, colliders: [{ x: 0, z: 0, r: 2, kind: "rock" }] };
    const p = { x: -4, z: 0 };
    moveActor(w, p, { x: 20, z: 1 }, 1);
    expect(walkable(w, p)).toBe(true);
    expect(p.x).toBeLessThan(0);
  });
  it("conecta entrada, objetivo e saída", () => {
    expect(route(world, world.spawn, world.objective).length).toBeGreaterThan(
      0,
    );
    expect(route(world, world.objective, world.exit).length).toBeGreaterThan(0);
  });
  it("troca preserva posições e cooldown", () => {
    const r = createRun(world, [906, 909]);
    const a = r.actors[0];
    a.hp = 47;
    step(r, { ...cmd, swap: 1 });
    expect(r.active).toBe(1);
    expect(a.hp).toBe(47);
    expect(r.swapCd).toBe(5);
    step(r, { ...cmd, swap: -1 });
    expect(r.active).toBe(1);
  });
  it("consolida uma única vez e não perde progresso anterior", () => {
    const r = createRun(world, [906]);
    r.pending = [25];
    const result = finish(r, "success");
    expect(finish(r, "defeat")).toBe(result);
    const p = consolidate(newProfile(), result);
    expect(consolidate(p, result)).toBe(p);
    expect(p.collection).toContain(25);
  });
  it("abandono descarta capturas pendentes", () => {
    const r = createRun(world, [906]);
    r.pending = [25];
    expect(finish(r, "abandon").captured).toEqual([]);
  });
  it("extração exige objetivo e permanência", () => {
    const r = createRun(world, [906]);
    Object.assign(r.actors[0], world.objective);
    step(r, { ...cmd, interact: true });
    expect(r.progress).toBe(1);
    Object.assign(r.actors[0], world.exit);
    step(r, { ...cmd, interact: true });
    expect(r.phase).toBe("extracting");
    for (let i = 0; i < 310; i++) step(r, cmd);
    expect(r.result?.outcome).toBe("success");
  });
  it("esquiva evita dano e impõe recarga", () => {
    const r = createRun(world, [906]);
    step(r, { ...cmd, dodge: true });
    expect(r.actors[0].dodgeCd).toBe(2);
    expect(r.actors[0].invulnerable).toBeGreaterThan(0);
  });
  it("rejeita save inválido", () => {
    expect(() => validateProfile({ version: 77 })).toThrow();
    expect(validateProfile(newProfile()).version).toBe(1);
  });
});
