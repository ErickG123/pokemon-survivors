import { describe, it, expect } from "vitest";
import {
  applyEffect, beltOf, clearEffects, createExpedition, distance, factsOf, finish, hasEffect, lootFor, modOf, nextWaypoint, poiNear, stageOf, step, takeHome, useProblem, ventureDone, walkable, type Actor, type Command, type Run, type World,
} from "../packages/game-core/src/index";
import { achievementsCatalog } from "../packages/game-content/src/achievements";
import { effects, type EffectId } from "../packages/game-content/src/effects";
import { castFor, classifications, normalEncounters, normalPool, obtainable, selectNormal, type EncounterContext } from "../packages/game-content/src/encounters";
import { evolution, restricted, species, speciesIds } from "../packages/game-content/src/index";
import { itemList, items, validateItems } from "../packages/game-content/src/items";
import { lootTables, oddsOf, rollLoot, validateLoot, type LootSource } from "../packages/game-content/src/loot";
import { venture, ventures, validateVentures } from "../packages/game-content/src/ventures";
import { regionProblem, setupProblem, playableWorlds, ventureProblem } from "../packages/game-content/src/worlds";
import { applyAction, consolidate, depart, gainsOf, metricOf, newProfile, repairProgress, settle, startForm, validateProfile, type Profile, type RunResult } from "../packages/contracts/src/index";
import coverage from "../packages/game-content/data/sprite-coverage.json";
import sprites from "../packages/game-content/data/sprites.json";
import reference from "../packages/game-content/data/reference.json";
import forest from "../apps/web/src/world.json";
import south from "../apps/web/src/forest-12347.json";
import north from "../apps/web/src/forest-12346.json";
import coast from "../apps/web/src/coast.json";
import caldera from "../apps/web/src/caldera.json";
import observatory from "../apps/web/src/observatory.json";
import memorial from "../apps/web/src/memorial.json";
import veil from "../apps/web/src/veil.json";
import tide from "../apps/web/src/tide.json";
import ember from "../apps/web/src/ember.json";
import wind from "../apps/web/src/wind.json";
import horizon from "../apps/web/src/horizon.json";
import { nextMark } from "./drivers/plan";
import echo from "../apps/web/src/echo.json";

const w = { forest, south, north, coast, caldera, observatory, memorial, veil, echo, tide, ember, wind, horizon } as unknown as Record<string, World>;
const all = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared", "ember_cleared", "wind_cleared", "tide_cleared"];
const idle: Command = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };
const open = (): World => ({ ...w.forest, terrain: undefined, decks: undefined, pois: [], grass: [], colliders: [] });
const run = (r: Run, n: number, c: Command = idle) => { for (let i = 0; i < n; i++) step(r, c); };
const seen = (r: Run, kind: string) => r.events.filter((e) => e.kind === kind);
const alone = (o: Partial<Parameters<typeof createExpedition>[1]> = {}, world = open()) => {
  const r = createExpedition(world, { team: [906], flags: all, ...o });
  r.actors = r.actors.filter((a) => a.team === "party");
  r.spawnCd = 1e9;
  return { r, me: r.actors[0] };
};
const roll = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const won = (x: Partial<RunResult> = {}): RunResult => ({ id: "r" + Math.random(), outcome: "success", ticks: 900, captured: [], credits: 20, research: 40, damage: 0, defeated: 0, seed: 12345, contract: "research", team: [906], ...x });

describe("P146 — elenco, licença e referência", () => {
  it("toda espécie em jogo tem sprite licenciada, dados e autor; o que saiu de jogo comercial ficou fora", () => {
    const ids = Object.keys(sprites.species).map(Number);
    expect(ids).toHaveLength(coverage.imported);
    expect(speciesIds).toEqual(ids.sort((a, b) => a - b));
    for (const s of Object.values(sprites.species) as { animations: Record<string, { credit: string; license: string }> }[])
      for (const a of Object.values(s.animations)) {
        expect(sprites.licenses).toContain(a.license);
        expect(a.credit).not.toBe("CHUNSOFT");
      }
    for (const id of coverage.excluded.extractedFromGame) expect(species(id)).toBeUndefined();
  });
  it("classificação ausente nunca vira permissão", () => {
    expect(restricted(9999)).toBe(true);
    for (const id of speciesIds) if ((reference.species as Record<string, { legendary: boolean; mythical: boolean }>)[id].legendary) expect(restricted(id)).toBe(true);
  });
  it("evolução com mais de um ramo mantém as alternativas; sem ramo não evolui", () => {
    expect((reference.evolutions as { from: number }[]).filter((e) => e.from === 840).length).toBeGreaterThan(1);
    expect(evolution[911]).toBeUndefined();
    expect([evolution[906], evolution[907], evolution[909], evolution[910], evolution[912], evolution[913]]).toEqual([907, 908, 910, 911, 913, 914]);
  });
});

describe("P149/P154 — fauna variada sem lendários", () => {
  const contexts: EncounterContext[] = (["forest", "coast", "caldera", "observatory", "memorial"] as const).flatMap((biome) =>
    (["trail", "grove", "shore", "grass", "fishing"] as const).flatMap((zone) => (["day", "night"] as const).flatMap((time) => (["clear", "rain"] as const).flatMap((weather) => (["expedition", "survivors", "endless"] as const).flatMap((mode) => [1, 3, 5].map((risk) => ({ biome, zone, time, weather, mode, level: 1 + risk, risk })))))),
  );
  it("50 mil sorteios em todos os contextos: nenhum lendário, mítico, especial ou guardião", () => {
    const next = roll(77);
    let drawn = 0;
    for (let i = 0; i < 50000; i++) {
      const e = selectNormal(contexts[i % contexts.length], next());
      if (!e) continue;
      drawn++;
      if (restricted(e.species) || classifications[e.species].legendary || [900, 609, 526, 802, 641].includes(e.species)) throw new Error("vazou " + e.species);
    }
    expect(drawn).toBeGreaterThan(20000);
  });
  it("toda espécie comum tem lugar onde aparecer e entra no total da Pokédex", () => {
    for (const e of normalEncounters) {
      const place = playableWorlds.find((p) => e.biomes.some((b) => b === p.biome) && p.risk >= e.minRisk! && p.risk <= e.maxRisk!);
      expect(place, String(e.species)).toBeDefined();
      expect(obtainable.has(e.species)).toBe(true);
    }
    expect(obtainable.size).toBeGreaterThan(400);
    for (const id of obtainable) expect(restricted(id)).toBe(false);
  });
  it("cada saída sorteia outro elenco, e de dia sempre há alguém na trilha", () => {
    const casts = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const cast = castFor("forest", 1, roll(i * 7919));
      casts.add(cast.join());
      expect(cast.length).toBeLessThanOrEqual(11);
      const pool = normalPool({ biome: "forest", zone: "trail", weather: "clear", time: "day", mode: "expedition", level: 1, risk: 1 }).filter((e) => cast.includes(e.species));
      expect(pool.length).toBeGreaterThan(0);
    }
    expect(casts.size).toBeGreaterThan(290);
  });
  it("o sal muda fauna e recompensa, nunca o mapa; o mesmo sal repete tudo", () => {
    const make = (salt: number) => createExpedition(w.forest, { team: [906], salt });
    expect(make(5).cast).toEqual(make(5).cast);
    expect(make(5).cast).not.toEqual(make(6).cast);
    expect(make(5).world.colliders).toEqual(make(6).world.colliders);
    expect(lootFor(make(5), "cache", "cache")).toEqual(lootFor(make(5), "cache", "cache"));
  });
});

describe("P147 — acesso às regiões", () => {
  const at = (file: string) => playableWorlds.find((p) => p.file === file);
  it("Trilha Norte após o Cap. 1, Porto após o Cap. 2, Torre após Cap. 2 e Memorial; tela, núcleo e sala usam a mesma regra", () => {
    const cases: [string, World, string[], boolean][] = [
      ["forest", w.forest, [], true], ["forest-12347", w.south, [], true], ["forest-12346", w.north, [], false], ["forest-12346", w.north, ["ch1_cleared"], true],
      ["coast", w.coast, ["ch1_cleared"], false], ["coast", w.coast, ["ch2_cleared"], true], ["memorial", w.memorial, [], false], ["memorial", w.memorial, ["ch1_cleared"], true],
      ["veil", w.veil, ["ch1_cleared", "ch2_cleared"], false], ["veil", w.veil, ["ch2_cleared", "memorial_cleared"], true], ["echo", w.echo, ["ch3_cleared"], true],
    ];
    for (const [file, world, flags, free] of cases) {
      expect(!regionProblem(at(file), flags), file).toBe(free);
      expect(!setupProblem({ world: file, mode: "expedition", contract: "research" }, flags), file).toBe(free);
      const start = () => createExpedition(world, { team: [906], flags });
      if (free) expect(start().phase).toBe("active");
      else expect(start).toThrow("Região bloqueada");
    }
  });
  it("vencer no contrato errado não abre a região seguinte; vencer no certo abre e avisa", () => {
    const p = newProfile(),
      loose = consolidate(p, won()),
      right = consolidate(p, won({ missionId: "m1-base-sinal" }));
    expect(regionProblem(at("forest-12346"), loose.campaignFlags)).toBeTruthy();
    expect(gainsOf(p, right).opened).toEqual(["forest-12346", "memorial"]);
  });
  it("incursão recusa modos sem objetivo", () => {
    for (const mode of ["survivors", "endless", "bossrush", "training"] as const) expect(() => createExpedition(w.memorial, { team: [906], flags: all, mode })).toThrow("Incursões");
  });
});

describe("AUX04 — raridade e drops", () => {
  it("catálogo e tabelas são válidos; erros de configuração são recusados", () => {
    expect(validateItems()).toEqual([]);
    expect(validateLoot()).toEqual([]);
    const t = lootTables.mob;
    expect(validateLoot({ x: { ...t, tiers: { common: 9000 } } })).toContain("x: raridades somam 9000");
    expect(validateLoot({ x: { ...t, entries: [{ item: "field_quartz", weight: Number.NaN }] } }).length).toBeGreaterThan(0);
    expect(validateLoot({ x: { ...t, entries: [{ item: "nada", weight: 1 }] } })).toContain("x: item inválido nada");
  });
  it("chance 0 nunca rende e 100% sempre rende, inclusive nos extremos do sorteio", () => {
    const never = { ...lootTables, mob: { ...lootTables.mob, drop: 0 } };
    for (const v of [0, 0.5, 1 - 1e-12]) {
      expect(rollLoot("mob", "forest", () => v, never)).toEqual([]);
      expect(rollLoot("cache", "forest", () => v).length).toBeGreaterThan(0);
    }
  });
  it("item de outro habitat não sai, e raridade vazia cede o peso às demais", () => {
    expect(oddsOf("cache", "forest").some((o) => o.item === "pearl_shell" || o.item === "veil_essence")).toBe(false);
    expect(oddsOf("cache", "coast").some((o) => o.item === "pearl_shell")).toBe(true);
    for (const s of Object.keys(lootTables) as LootSource[]) {
      const total = oddsOf(s, "forest").reduce((n, o) => n + o.chance, 0);
      expect(total, s).toBeCloseTo(lootTables[s].drop / 10000, 9);
    }
  });
  it.each(Object.keys(lootTables) as LootSource[])("%s: 100 mil sorteios ficam a até 4 desvios da chance declarada", (source) => {
    const biome = "memorial",
      n = 100000,
      next = roll(4242),
      one = { ...lootTables, [source]: { ...lootTables[source], rolls: 1 } },
      count: Record<string, number> = {};
    for (let i = 0; i < n; i++) for (const d of rollLoot(source, biome, next, one)) count[d.item] = (count[d.item] || 0) + 1;
    for (const o of oddsOf(source, biome)) {
      const sigma = Math.sqrt(n * o.chance * (1 - o.chance));
      expect(Math.abs((count[o.item] || 0) - n * o.chance), `${source}/${o.item}`).toBeLessThan(4 * sigma + 3);
    }
  });
  it("derrota rende uma vez, mesmo com vários golpes no mesmo tick, e cai em chão firme", () => {
    for (let salt = 0; salt < 40; salt++) {
      const { r, me } = alone({ salt }, w.forest);
      const wild = { ...me, id: 50, team: "wild" as const, species: 659, hp: 1, maxHp: 50, x: me.x, z: me.z - 1.5, boss: true, effects: [] };
      r.actors.push(wild);
      applyEffect(r, wild, "burn", me.id);
      applyEffect(r, wild, "poison", me.id);
      for (const e of (wild as Actor).effects!) e.next = r.tick + 1;
      run(r, 3, { ...idle, aim: wild, autoAttack: true });
      expect(seen(r, "defeat")).toHaveLength(1);
      expect(r.defeated).toBe(1);
      for (const d of r.drops || []) expect(walkable(r.world, d)).toBe(true);
    }
  });
});

describe("AUX07 — uso de itens em campo", () => {
  it("consome uma unidade só com efeito possível; recusa não gasta", () => {
    const { r, me } = alone({ supplies: [{ oran_berry: 2, pecha_berry: 1 }] });
    expect(beltOf(r, me)).toEqual([{ item: "oran_berry", quantity: 2 }, { item: "pecha_berry", quantity: 1 }]);
    step(r, { ...idle, use: "oran_berry" });
    step(r, { ...idle, use: "pecha_berry" });
    expect(seen(r, "use_reject").map((e) => e.type)).toEqual(["vida_cheia", "sem_efeito"]);
    me.hp = 40;
    run(r, 5, { ...idle, use: "oran_berry" });
    expect([me.hp, beltOf(r, me)[0].quantity]).toEqual([70, 1]);
    run(r, 90);
    me.hp = me.maxHp - 5;
    step(r, { ...idle, use: "oran_berry" });
    expect([me.hp, seen(r, "use").at(-1)!.amount]).toEqual([me.maxHp, 5]);
    expect(useProblem(r, me, "oran_berry")).toBe("sem_item");
    step(r, { ...idle, use: "constructor" });
    step(r, { ...idle, use: "lineage_crystal" });
    expect(me.hp).toBe(me.maxHp);
  });
  it("sobra volta na extração, usado não volta, e a derrota perde tudo", () => {
    let p: Profile = { ...newProfile(), inventory: { oran_berry: 6, field_kit: 1 }, loadout: { oran_berry: 5, field_kit: 1 } };
    const out = depart(p);
    p = out.progress;
    const { r, me } = alone({ supplies: [out.supplies] });
    me.hp = 10;
    step(r, { ...idle, use: "oran_berry" });
    const win = consolidate(p, finish(structuredClone(r), "success"), takeHome(r));
    expect(win.inventory).toEqual({ oran_berry: 5 });
    expect(consolidate(p, finish(r, "defeat"), takeHome(r)).inventory).toEqual({ oran_berry: 1 });
  });
  it("em cooperação cada um usa o que levou", () => {
    const r = createExpedition(open(), { team: [906, 909], coop: true, supplies: [{ oran_berry: 1 }, {}] }),
      [a, b] = r.actors;
    a.hp = b.hp = 20;
    step(r, idle, { [a.id]: { ...idle, use: "oran_berry" }, [b.id]: { ...idle, use: "oran_berry" } });
    expect([a.hp, b.hp]).toEqual([50, 20]);
    expect(takeHome(r, 2)).toEqual({});
  });
});

describe("AUX08 — efeitos", () => {
  const given = (id: EffectId) => {
    const x = alone();
    applyEffect(x.r, x.me, id);
    return x;
  };
  it("dura o tempo declarado, termina uma vez e o atributo volta exato", () => {
    for (const d of Object.values(effects)) {
      const { r, me } = given(d.id);
      me.hp = 60;
      const ticks = Math.round(d.seconds * 60);
      run(r, ticks - 1);
      expect(hasEffect(me, d.id), d.id).toBe(true);
      run(r, 1);
      expect(hasEffect(me, d.id), d.id).toBe(false);
      expect(seen(r, "fade").filter((e) => e.type === d.id)).toHaveLength(1);
      expect([modOf(me, "speed"), modOf(me, "taken"), modOf(me, "dealt")]).toEqual([1, 1, 1]);
      if (d.perSecond) expect(me.hp - 60, d.id).toBe(d.perSecond * d.seconds);
    }
  });
  it("reaplicar renova em vez de somar; veneno acumula até 3", () => {
    const { r, me } = given("haste");
    applyEffect(r, me, "haste");
    expect(modOf(me, "speed")).toBe(1.25);
    for (let i = 0; i < 6; i++) applyEffect(r, me, "poison");
    expect(me.effects!.find((e) => e.id === "poison")!.stacks).toBe(3);
  });
  it("atordoar trava, passa e dá imunidade; guardião não é atordoado", () => {
    const { r, me } = given("stun"),
      z = me.z;
    run(r, 20, { ...idle, move: { x: 0, z: -1 }, attack: true });
    expect([me.z, seen(r, "windup").length]).toEqual([z, 0]);
    run(r, 20, { ...idle, move: { x: 0, z: -1 } });
    expect(me.z).toBeLessThan(z);
    expect(applyEffect(r, me, "stun")).toBe(false);
    run(r, 240);
    expect(applyEffect(r, me, "stun")).toBe(true);
    const boss = { ...me, id: 77, boss: true, effects: [], immune: {} } as Actor;
    expect(applyEffect(r, boss, "stun")).toBe(false);
  });
  it("curar um efeito não mexe nos outros; cair e ser contido também têm regra", () => {
    const { r, me } = given("ward");
    applyEffect(r, me, "poison");
    clearEffects(r, me, ["poison"]);
    expect(me.effects!.map((e) => e.id)).toEqual(["ward"]);
    me.containedUntil = r.tick + 300;
    run(r, 200);
    expect(hasEffect(me, "ward")).toBe(true);
  });
  it("Couraça reduz e Fragilidade aumenta o dano de um golpe igual", () => {
    const taken = (id?: EffectId) => {
      const { r, me } = alone();
      if (id) applyEffect(r, me, id);
      const foe = { ...me, id: 60, team: "wild" as const, species: 517, x: me.x, z: me.z - 1.5, attackCd: 0, windup: 0.01, effects: [], attack: { kind: "slam" as const, dir: { x: 0, z: 1 }, reach: 2, full: 0.6 } };
      r.actors.push(foe);
      run(r, 1);
      return me.maxHp - me.hp;
    };
    expect(taken("ward")).toBeLessThan(taken());
    expect(taken("frail")).toBeGreaterThan(taken());
  });
});

describe("P149 — coletas, pesca e capim", () => {
  it("cada fruteira, erva e veio rende uma vez o item sorteado", () => {
    const { r, me } = alone({}, w.forest);
    for (const p of w.forest.pois!.filter((v) => ["berry", "herb", "ore"].includes(v.kind))) {
      Object.assign(me, { x: p.x, z: p.z });
      expect(poiNear(r, me)?.id).toBe(p.id);
      const expected = lootFor(r, p.kind as LootSource, p.id);
      step(r, { ...idle, interact: true });
      step(r, { ...idle, interact: true });
      expect(seen(r, "harvest").filter((e) => e.at!.x === p.x && e.at!.z === p.z).map((e) => [e.type, e.amount])).toEqual(expected.map((d) => [d.item, d.quantity]));
    }
    expect(factsOf(r).stats.nodes).toBe(6);
  });
  it("pesca: puxar na janela rende, cedo ou tarde solta, e andar cancela", () => {
    const { r, me } = alone({}, w.coast),
      spot = w.coast.pois!.find((p) => p.kind === "fishing")!;
    const cast = () => {
      Object.assign(me, { x: spot.x, z: spot.z });
      step(r, { ...idle, interact: true });
      return r.lines![me.id];
    };
    cast();
    step(r, { ...idle, interact: true });
    expect([seen(r, "line_lost").length, r.opened]).toEqual([1, undefined]);
    let line: { bite: number; until: number } = cast();
    run(r, line.until - r.tick + 1);
    expect([seen(r, "line_lost").length, r.lines]).toEqual([2, {}]);
    cast();
    run(r, 30, { ...idle, move: { x: 1, z: 0 } });
    run(r, 30, { ...idle, move: { x: -1, z: 0 } });
    expect(seen(r, "line_lost")).toHaveLength(3);
    line = cast();
    run(r, line.bite - r.tick + 5);
    expect(seen(r, "bite")).toHaveLength(2);
    step(r, { ...idle, interact: true });
    expect(r.opened).toEqual([spot.id]);
    expect(factsOf(r).stats.catches).toBe(1);
  });
  it("capim alto avisa antes, respeita espera e limite por área", () => {
    const { r, me } = alone({}, w.forest),
      g = w.forest.grass![0];
    let foes = 0;
    for (let i = 0; i < 60 * 180; i++) {
      Object.assign(me, { x: g.x + Math.sin(i / 20), z: g.z, hp: 100 });
      step(r, { ...idle, move: { x: Math.cos(i / 20), z: 0 } });
      if (r.choices) step(r, { ...idle, upgrade: 0 });
      foes += seen(r, "spawn").filter((e) => e.tick === r.tick).length;
      r.actors = r.actors.filter((a) => a.team === "party");
    }
    expect(r.stirred![g.id].n).toBe(3);
    expect(foes).toBeLessThanOrEqual(3);
  });
});

/** Joga uma incursão de verdade: anda, luta, lê, acende e extrai com comandos comuns. Nada do estado é escrito. */
function delve(world: World, o: Partial<Parameters<typeof createExpedition>[1]>, hp = 0) {
  const r = createExpedition(world, { team: [911, 908, 914], flags: all, ...o });
  if (hp) for (const a of r.actors) if (a.team === "party") a.hp = a.maxHp = hp;
  let move = { x: 0, z: 0 };
  const stages = new Set<number>();
  for (let t = 0; t < 60 * 60 * 8 && !r.result; t++) {
    if (r.choices) { step(r, { ...idle, upgrade: 0 }); continue; }
    stages.add(r.venture!.stage);
    const me = r.actors.filter((a) => a.team === "party")[r.active],
      stage = stageOf(r);
    const spot = nextMark(r, me),
      anchor = stage?.boss && (stage.boss.at === "objective" ? r.world.objective : r.world.anchors![stage.boss.at]),
      goal = spot || anchor || (r.progress ? r.world.exit : r.world.objective);
    const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0 && distance(a, me) < 7).sort((a, b) => distance(a, me) - distance(b, me))[0],
      near = distance(me, goal) < (spot ? 1.6 : 2.6),
      danger = (r.blasts || []).some((b) => distance(b, me) < b.r + 0.4) || (foe && foe.windup > 0 && foe.windup < 0.25 && distance(foe, me) < 5);
    if (t % 8 === 0) {
      const to = nextWaypoint(r.world, me, goal),
        axis = (d: number) => (Math.abs(d) > 0.35 ? Math.sign(d) : 0),
        hold = near || (foe && !stage?.seconds && distance(foe, me) < 4);
      move = hold ? { x: 0, z: 0 } : { x: axis(to.x - me.x), z: axis(to.z - me.z) };
    }
    step(r, { move: danger && !move.x && !move.z ? { x: 1, z: 0 } : move, aim: foe || goal, autoAttack: true, skill: !!foe, dodge: !!danger, interact: near && t % (spot?.kind === "lever" ? 40 : 6) === 0 });
    expect(walkable(r.world, me)).toBe(true);
  }
  return { r, stages };
}
describe("P151–P154 — incursões e eventos", () => {
  it("dados coerentes: pontos, portões e postos existem no mundo de cada uma", () => {
    expect(validateVentures()).toEqual([]);
    for (const v of ventures) {
      const world = w[v.world === "observatory" ? "observatory" : v.world];
      for (const s of v.stages) {
        for (const t of s.targets || []) expect(world.pois!.some((p) => p.id === t), `${v.id}/${t}`).toBe(true);
        if (s.opens) expect(world.gates!.some((g) => g.id === s.opens)).toBe(true);
        for (const p of [...(s.packs || []), ...(s.boss ? [s.boss] : [])]) if (p.at !== "objective") expect(world.anchors![p.at], `${v.id}/${p.at}`).toBeDefined();
        for (const p of s.packs || []) expect(restricted(p.species)).toBe(false);
        if (s.boss && restricted(s.boss.species)) expect(v.exclusive).toBe(true);
      }
    }
  });
  it.each([["memorial", "memorial", undefined], ["veil-tower", "veil", undefined], ["echo-cave", "echo", undefined], ["tide-crypt", "tide", undefined], ["ember-cave", "ember", undefined], ["wind-shrine", "wind", undefined], ["horizon-chamber", "horizon", undefined], ["shadow-vigil", "memorial", "shadow-vigil"], ["high-wind", "observatory", "high-wind"]] as const)("%s: do portão fechado à extração, só com comandos de jogador", (id, file, eventId) => {
    const { r, stages } = delve(w[file], { eventId, salt: 3 }, 900);
    expect(r.result, JSON.stringify(r.venture)).toMatchObject({ outcome: "success", venture: id });
    expect(stages.size).toBe(venture(id)!.stages.length + 1);
  }, 60000);
  it("portão fechado barra de verdade; aberto, deixa passar", () => {
    const r = createExpedition(w.veil, { team: [906], flags: all }),
      g = w.veil.gates![0];
    expect(walkable(r.world, { x: g.x, z: g.z })).toBe(false);
    expect(walkable(w.veil, { x: g.x, z: g.z })).toBe(true);
    r.actors = r.actors.filter((a) => a.team === "party");
    for (const n of [1, 2, 3]) {
      const p = w.veil.pois!.find((v) => v.id === "sign-" + n)!;
      Object.assign(r.actors[0], { x: p.x, z: p.z + 1.6 });
      step(r, { ...idle, interact: true });
    }
    expect([r.venture!.stage, r.opened]).toEqual([1, ["gate-1"]]);
    expect(walkable(r.world, { x: g.x, z: g.z })).toBe(true);
  });
  it("chefe de incursão não se cura nem desiste com a equipe na porta da sala", () => {
    const r = createExpedition(w.veil, { team: [906], flags: all, salt: 2 }),
      me = r.actors[0];
    r.actors = [me];
    r.world = { ...r.world, colliders: r.world.colliders.filter((c) => !c.gate) };
    r.venture!.stage = 2;
    Object.assign(me, { x: -3, z: -14, hp: 1e6, maxHp: 1e6 });
    run(r, 120);
    const boss = r.actors.find((a) => a.boss)!;
    expect(boss.mind!.mode).toBe("hunt");
    boss.hp = 100;
    let top = 100;
    // Vai e volta entre a galeria e a sala, onde a coleira antiga devolvia vida.
    for (let i = 0; i < 60 * 60; i++) {
      Object.assign(me, { x: -10, z: i % 600 < 300 ? -5.5 : 4 });
      step(r, idle);
      top = Math.max(top, boss.hp);
    }
    expect(top).toBe(100);
    expect(boss.mind!.mode).not.toBe("return");
  });
  it("ordem errada apaga as lanternas; a certa muda a cada saída", () => {
    const orders = new Set(Array.from({ length: 30 }, (_, salt) => createExpedition(w.memorial, { team: [906], flags: all, salt }).venture!.order.join()));
    expect(orders.size).toBe(6);
    const r = createExpedition(w.memorial, { team: [906], flags: all });
    r.venture!.stage = 1;
    const light = (id: string) => {
      const p = w.memorial.pois!.find((v) => v.id === id)!;
      Object.assign(r.actors[0], { x: p.x, z: p.z + 1.4 });
      step(r, { ...idle, interact: true });
    };
    light(r.venture!.order[0]);
    light(r.venture!.order[2]);
    expect([r.venture!.lit, r.venture!.stage]).toEqual([[], 1]);
    r.venture!.order.forEach(light);
    expect(ventureDone(r)).toBe(true);
  });
  it("ressonância expira e recomeça", () => {
    const r = createExpedition(w.echo, { team: [906], flags: all });
    r.actors = r.actors.filter((a) => a.team === "party");
    const p = w.echo.pois!.find((v) => v.id === "crystal-1")!;
    Object.assign(r.actors[0], { x: p.x, z: p.z + 1.5, hp: 9000, maxHp: 9000 });
    step(r, { ...idle, interact: true });
    expect(r.venture!.lit).toEqual(["crystal-1"]);
    run(r, 40 * 60 + 1);
    expect([r.venture!.lit, r.venture!.deadline, seen(r, "hushed").length]).toEqual([[], undefined, 1]);
  });
  it("cair depois do portão recomeça dele uma vez; antes, ou de novo, é derrota", () => {
    const r = createExpedition(w.veil, { team: [906, 909], flags: all }),
      party = r.actors.filter((a) => a.team === "party");
    r.venture!.checkpoint = { x: -3, z: 14 };
    for (const a of party) a.hp = 0;
    step(r, idle);
    expect(r.result).toBeUndefined();
    expect(party.map((a) => a.hp)).toEqual([60, 60]);
    for (const a of party) a.hp = 0;
    step(r, idle);
    expect(r.result?.outcome).toBe("defeat");
    const early = createExpedition(w.veil, { team: [906], flags: all });
    early.actors[0].hp = 0;
    step(early, idle);
    expect(early.result?.outcome).toBe("defeat");
  });
  it("evento: exige marco, mundo e material; cobra uma vez e a captura segue regra própria", () => {
    expect(ventureProblem("shadow-vigil", "memorial", ["ch1_cleared"])).toContain("Torre do Véu");
    expect(ventureProblem("shadow-vigil", "coast", all)).toContain("outra região");
    expect(() => createExpedition(w.memorial, { team: [906], flags: ["ch1_cleared"], eventId: "shadow-vigil" })).toThrow();
    const p: Profile = { ...newProfile(), campaignFlags: all, inventory: { veil_essence: 4 } };
    expect(() => depart({ ...p, inventory: { veil_essence: 2 } }, "expedition", "shadow-vigil")).toThrow("Faltam 3");
    expect(depart(p, "expedition", "shadow-vigil").progress.inventory).toEqual({ veil_essence: 1 });
    const { r } = delve(w.memorial, { eventId: "shadow-vigil", salt: 9 }, 900);
    expect(r.actors.filter((a) => a.species === 802 && a.boss)).toHaveLength(1);
    const boss = r.actors.find((a) => a.species === 802)!;
    expect(boss.conquest).toEqual(venture("shadow-vigil")!.capture);
  });
  it("primeira conclusão paga a recompensa única; repetir não; sem o marco não conclui", () => {
    const p: Profile = { ...newProfile(), campaignFlags: ["ch1_cleared"] },
      first = consolidate(p, won({ seed: 20001, venture: "memorial" })),
      again = consolidate(first, won({ seed: 20001, venture: "memorial" }));
    expect(first.campaignFlags).toContain("memorial_cleared");
    expect(first.inventory).toEqual({ veil_essence: 2, sitrus_berry: 2 });
    expect([again.clears.memorial, again.credits - first.credits]).toEqual([2, 20]);
    expect(again.inventory).toEqual(first.inventory);
    expect(consolidate(newProfile(), won({ venture: "memorial" })).clears).toEqual({});
    expect(first.completedMissions).toEqual([]);
  });
});

describe("P155 — evolução", () => {
  it.each([[906, 907, 908], [909, 910, 911], [912, 913, 914]])("%i → %i → %i em campo, nos níveis 3 e 6 da saída, uma forma por vez", (a, b, c) => {
    const { r, me } = alone({ team: [a] });
    const forms = [me.species];
    for (let i = 0; i < 6; i++) {
      r.xp = r.level * 30;
      step(r, idle);
      const hp = me.hp / me.maxHp;
      step(r, { ...idle, upgrade: 0 });
      expect(me.hp / me.maxHp).toBeGreaterThanOrEqual(hp - 0.01);
      if (me.species !== forms.at(-1)) forms.push(me.species);
    }
    expect(forms).toEqual([a, b, c]);
    expect(me.maxHp).toBe(124);
    const p = consolidate(newProfile(), finish(r, "success"));
    expect([p.dex[b].registered, p.dex[c].registered, p.collection.includes(b)]).toEqual([true, true, false]);
    expect(p.stats.evolutions).toBe(2);
  });
  it("treinar e dominar mudam a forma de saída, com requisito e custo cobrados uma vez", () => {
    let p: Profile = { ...newProfile(), credits: 50, inventory: { lineage_crystal: 1 } };
    expect(() => applyAction(p, { type: "master", species: 906 })).toThrow("Treine");
    p = applyAction(p, { type: "train", species: 906 });
    expect(startForm(p, 906)).toBe(907);
    expect(() => applyAction(p, { type: "master", species: 906 })).toThrow("nível 5");
    expect(p.inventory.lineage_crystal).toBe(1);
    p = { ...p, rosterMeta: { 906: { permanentXp: 400, level: 5, learnedMoves: [], equippedMoves: [] } } };
    p = applyAction(p, { type: "master", species: 906 });
    expect([startForm(p, 906), p.inventory]).toEqual([908, {}]);
    expect(startForm(validateProfile(JSON.parse(JSON.stringify(p))), 906)).toBe(908);
  });
});

describe("AUX02 — Pokédex", () => {
  it("avistar vale na derrota; registrar só com extração; repetir captura não cria espécie", () => {
    const facts = { seen: { 659: 2, 664: 1 }, evolved: [907], stats: { defeated: 3 } };
    const lost = consolidate(newProfile(), won({ outcome: "defeat", captured: [], facts }));
    expect(lost.dex[659]).toEqual({ seen: 2, caught: 0 });
    expect(lost.dex[907]).toBeUndefined();
    const once = consolidate(lost, won({ captured: [659], facts })),
      twice = consolidate(once, won({ captured: [659], facts }));
    expect([once.dex[659].registered, twice.dex[659].caught, metricOf(once, "registered"), metricOf(twice, "registered")]).toEqual([true, 2, 5, 5]);
    expect(gainsOf(newProfile(), once).registered).toEqual([659, 907]);
  });
  it("o núcleo conta cada criatura vista uma vez, e só quando está à vista", () => {
    const { r, me } = alone();
    const foe = { ...me, id: 60, team: "wild" as const, species: 659, x: me.x, z: me.z - 6, mind: { mode: "alert" as const, until: 1e9, home: { x: 0, z: 0 } } };
    r.actors.push(foe, { ...foe, id: 61, species: 664, z: me.z - 30 });
    run(r, 60);
    expect(factsOf(r).seen).toEqual({ 659: 1 });
  });
  it("save antigo ganha registro do que já tem, sem avistamento nem captura inventados", () => {
    const old = JSON.parse(JSON.stringify({ ...newProfile(), collection: [906, 909, 912, 930] }));
    for (const k of ["dex", "stats", "clears", "claimed", "mastered"]) delete old[k];
    for (const k of ["item1", "item2", "item3", "item4"]) delete old.settings.bindings[k];
    old.settings.bindings.dodge = "KeyZ";
    const p = validateProfile(old);
    expect(p.dex[930]).toEqual({ seen: 0, caught: 0, registered: true });
    expect(new Set(Object.values(p.settings.bindings)).size).toBe(Object.keys(p.settings.bindings).length);
    expect(p.settings.bindings.dodge).toBe("KeyZ");
  });
});

describe("AUX03 — conquistas", () => {
  it("alcança exatamente na meta, fica para sempre e resgata uma vez", () => {
    const def = achievementsCatalog.find((a) => a.id === "defeat_25")!,
      at = (n: number) => settle(newProfile(), won({ outcome: "defeat", facts: { seen: {}, evolved: [], stats: { defeated: n } } }));
    expect(at(24).achievements).not.toContain(def.id);
    let p = at(25);
    expect(p.achievements).toContain(def.id);
    expect(() => applyAction(p, { type: "claim", achievement: "defeat_200" })).toThrow("não alcançada");
    const before = p.credits;
    p = applyAction(p, { type: "claim", achievement: def.id });
    expect(p.credits).toBe(before + def.reward.credits!);
    expect(() => applyAction(p, { type: "claim", achievement: def.id })).toThrow("já resgatada");
  });
  it("o mesmo resultado aplicado de novo não conta duas vezes", () => {
    const r = won({ facts: { seen: {}, evolved: [], stats: { defeated: 5 } } }),
      p = consolidate(newProfile(), r);
    expect(consolidate(p, r)).toBe(p);
  });
  it("toda conquista é possível com o conteúdo atual e paga algo que existe", () => {
    for (const a of achievementsCatalog) {
      expect(a.target).toBeGreaterThan(0);
      for (const id of Object.keys(a.reward.items || {})) expect(items[id], a.id).toBeDefined();
      if (["seen", "registered", "studied"].includes(a.metric)) expect(a.target).toBeLessThan(obtainable.size);
      if (a.metric === "reports") expect(a.target).toBeLessThanOrEqual(5);
    }
  });
});

describe("AUX06 — posto", () => {
  it("compra em quantidade, venda e entrega fecham as contas; bloqueio e limites valem na regra", () => {
    let p: Profile = { ...newProfile(), credits: 100 };
    p = applyAction(p, { type: "buy", item: "oran_berry", quantity: 5 });
    expect([p.credits, p.inventory.oran_berry]).toEqual([60, 5]);
    p = applyAction(p, { type: "sell", item: "oran_berry", quantity: 2 });
    expect([p.credits, p.inventory.oran_berry]).toEqual([66, 3]);
    expect(() => applyAction(p, { type: "buy", item: "shell_tonic" })).toThrow("Conclua o Capítulo 1");
    expect(() => applyAction(p, { type: "buy", item: "old_seal" })).toThrow("não vende");
    expect(() => applyAction({ ...p, inventory: { lineage_crystal: 1 } }, { type: "sell", item: "lineage_crystal" })).toThrow("não compra");
    for (const quantity of [0, -1, 1.5, Number.NaN, 1e9]) expect(() => applyAction(p, { type: "buy", item: "oran_berry", quantity })).toThrow();
    p = applyAction({ ...p, inventory: { raw_amber: 2 } }, { type: "deliver", item: "raw_amber", quantity: 2 });
    expect([p.research, p.inventory]).toEqual([52, {}]);
    expect(() => applyAction(p, { type: "deliver", item: "oran_berry" })).toThrow("não estuda");
  });
  it("nenhum ciclo de compra e venda dá lucro e todo item tem uso", () => {
    for (const i of itemList) if (i.cost !== undefined && i.sell !== undefined) expect(i.sell).toBeLessThan(i.cost);
    expect(repairProgress({ inventory: { oran_berry: 3, zero: 0 } }).inventory).toEqual({ oran_berry: 3 });
  });
});
