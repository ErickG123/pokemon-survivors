import { describe, it, expect } from "vitest";
import {
  route,
  walkable,
  createCoopRun,
  step,
  createMode,
  reroll,
  createRun,
} from "../packages/game-core/src/index";
import a from "../apps/web/src/world.json";
import b from "../apps/web/src/forest-12346.json";
import c from "../apps/web/src/forest-12347.json";
import d from "../apps/web/src/coast.json";
import e from "../apps/web/src/base-ambar.json";
import f from "../apps/web/src/caldera.json";
import g from "../apps/web/src/observatory.json";
import type { World } from "../packages/game-core/src/index";
const worlds = [a, b, c, d, e, f, g] as unknown as World[];
describe("mundo e sessões", () => {
  for (const w of worlds)
    it("conecta os pontos da seed " + w.seed, () => {
      expect(walkable(w, w.spawn)).toBe(true);
      expect(route(w, w.spawn, w.objective).length).toBeGreaterThan(0);
      expect(route(w, w.objective, w.exit).length).toBeGreaterThan(0);
    });
  it("aplica comandos independentes na mesma simulação", () => {
    const r = createCoopRun(worlds[0], [906, 909]);
    const before = r.actors[1].x;
    step(
      r,
      { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 } },
      {
        1: { move: { x: 0, z: -1 }, aim: { x: 0, z: 0 } },
        2: { move: { x: 1, z: 0 }, aim: { x: 0, z: 0 } },
      },
    );
    expect(r.tick).toBe(1);
    expect(r.actors[1].x).toBeGreaterThan(before);
  });
  it("oferece melhorias reproduzíveis e limita reroll", () => {
    const r = createRun(worlds[0], [906]);
    r.xp = 30;
    step(r, { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 } });
    expect(r.offers).toHaveLength(3);
    expect(reroll(r)).toBe(true);
    expect(reroll(r)).toBe(false);
    step(r, { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 }, upgrade: 0 });
    expect(r.level).toBe(2);
  });
  it("treino não acumula XP permanente", () => {
    const r = createMode(worlds[0], [906], "training");
    for (let i = 0; i < 100; i++)
      step(r, { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 } });
    expect(r.xp).toBe(0);
    expect(r.choices).toBe(false);
  });
});
