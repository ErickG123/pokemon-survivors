import { describe, it, expect } from "vitest";
import {
  normalEncounters,
  normalPool,
  normalRejection,
  selectNormal,
  validateEncounters,
  authorizeExclusive,
  inspectEncounters,
  classifications,
  restrictedSpecies,
  type Classification,
  type EncounterContext,
  type EncounterEntry,
} from "../packages/game-content/src/encounters";
import {
  createRun,
  createMode,
  createCoopRun,
  step,
  random,
  type World,
} from "../packages/game-core/src/index";
import forestWorld from "../apps/web/src/world.json";
import coastWorld from "../apps/web/src/coast.json";

const forest = forestWorld as unknown as World;
const coast = coastWorld as unknown as World;
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

function seededRolls(seed: number, count: number) {
  const state = { rng: seed >>> 0 };
  return Array.from({ length: count }, () => random(state));
}

describe("P54A — Política de encontros, raridade e exclusivos", () => {
  it("valida que o catálogo normal ativo não contém erros, desconhecidos ou restritos", () => {
    expect(validateEncounters(normalEncounters)).toEqual([]);
  });

  it("rejeita espécies canônicas lendárias, míticas e desconhecidas no pool normal", () => {
    const flags: Record<number, Classification> = {
      ...classifications,
      150: { speciesId: 150, form: "mewtwo", legendary: true, mythical: false },
      151: { speciesId: 151, form: "mew", legendary: false, mythical: true },
    };
    const baseEntry: EncounterEntry = {
      species: 150,
      rarity: "rare",
      biomes: ["forest"],
      zones: ["trail"],
      weather: ["clear"],
      time: ["day"],
      modes: ["expedition", "survivors", "endless"],
      minLevel: 1,
      maxLevel: 99,
      weight: 5,
      limit: 3,
      cooldown: 1,
      capturable: true,
    };
    expect(normalRejection(baseEntry, flags)).toBe("espécie canônica restrita");
    expect(normalRejection({ ...baseEntry, species: 151 }, flags)).toBe(
      "espécie canônica restrita",
    );
    expect(normalRejection({ ...baseEntry, species: 9999 }, flags)).toBe(
      "classificação desconhecida",
    );
    // Guardiões, ultracriaturas e paradoxos não têm marca de lendário na fonte e mesmo assim ficam fora.
    for (const species of [900, 609, 526, 793, 984]) expect(normalRejection({ ...baseEntry, species }), String(species)).toBe("espécie especial");
    // Pelo elenco real, sem marcas de teste.
    for (const species of [150, 641, 802]) expect(normalRejection({ ...baseEntry, species })).toBe("espécie canônica restrita");
  });

  it("mantém zero lendários/míticos/restritos em >= 200 seeds por conjunto de condições", () => {
    const contexts: EncounterContext[] = [
      { biome: "forest", zone: "trail", weather: "clear", time: "day", mode: "expedition", level: 1 },
      { biome: "forest", zone: "grove", weather: "rain", time: "night", mode: "survivors", level: 5 },
      { biome: "coast", zone: "shore", weather: "clear", time: "day", mode: "endless", level: 10 },
      { biome: "coast", zone: "trail", weather: "rain", time: "night", mode: "expedition", level: 3 },
      { biome: "unknown", zone: "trail", weather: "clear", time: "day", mode: "expedition", level: 1 },
    ];
    for (const ctx of contexts) {
      const rolls = seededRolls(1000 + contexts.indexOf(ctx) * 77, 220);
      const report = inspectEncounters(ctx, rolls);
      if (ctx.biome === "unknown") {
        expect(report.allowed).toEqual([]);
        expect(Object.keys(report.histogram)).toEqual([]);
      } else {
        expect(report.allowed.length).toBeGreaterThan(0);
        for (const [sp] of Object.entries(report.histogram)) {
          const id = Number(sp);
          expect(classifications[id]?.legendary).toBe(false);
          expect(classifications[id]?.mythical).toBe(false);
          expect(restrictedSpecies.has(id)).toBe(false);
        }
      }
    }
  });

  it("autoriza encontros exclusivos apenas com local, modo, gate e limites válidos", () => {
    expect(
      authorizeExclusive({
        id: "ruin-guardian",
        species: 900,
        layout: "forest",
        mode: "expedition",
        location: "objective",
        gate: "objective",
        gateSatisfied: true,
        appearances: 0,
        elapsed: 0,
      }),
    ).toBeDefined();

    expect(
      authorizeExclusive({
        id: "ruin-guardian",
        species: 900,
        layout: "forest",
        mode: "endless",
        location: "objective",
        gate: "objective",
        gateSatisfied: true,
        appearances: 0,
        elapsed: 0,
      }),
    ).toBeUndefined();

    expect(
      authorizeExclusive({
        id: "ruin-guardian",
        species: 900,
        layout: "forest",
        mode: "expedition",
        location: "objective",
        gate: "objective",
        gateSatisfied: true,
        appearances: 1,
        elapsed: 0,
      }),
    ).toBeUndefined();

    expect(
      authorizeExclusive({
        id: "ruin-guardian",
        species: 900,
        layout: "forest",
        mode: "expedition",
        location: "trail",
        gate: "objective",
        gateSatisfied: false,
        appearances: 0,
        elapsed: 0,
      }),
    ).toBeUndefined();
  });

  it("respeita política de spawn em expedição, survivors, endless, training, bossrush e coop", () => {
    const runs = [
      createRun(forest, [906], "research"),
      createRun(coast, [912], "defense"),
      createMode(forest, [909], "survivors"),
      createMode(forest, [906], "endless"),
      createMode(forest, [906], "training"),
      createMode(forest, [906], "bossrush"),
      createCoopRun(forest, [906, 909, 912]),
    ];
    for (const r of runs) {
      for (let t = 0; t < 240; t++) step(r, idle);
      const wilds = r.actors.filter((a) => a.team === "wild");
      for (const w of wilds) {
        const cls = classifications[w.species];
        expect(cls).toBeDefined();
        expect(cls.legendary).toBe(false);
        expect(cls.mythical).toBe(false);
        if (w.spawnReason?.startsWith("fauna-")) {
          expect(restrictedSpecies.has(w.species)).toBe(false);
        }
      }
    }
    expect(normalPool({
      biome: "forest",
      zone: "trail",
      weather: "clear",
      time: "day",
      mode: "training",
      level: 1,
    })).toEqual([]);
    expect(selectNormal({
      biome: "forest",
      zone: "trail",
      weather: "clear",
      time: "day",
      mode: "expedition",
      level: 1,
    }, 0.5)).toBeDefined();
  });
});
