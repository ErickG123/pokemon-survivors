import { describe, expect, it } from "vitest";
import base from "../apps/web/src/base-ambar.json";
import coast from "../apps/web/src/coast.json";
import ember from "../apps/web/src/ember.json";
import forest from "../apps/web/src/world.json";
import memorial from "../apps/web/src/memorial.json";
import tide from "../apps/web/src/tide.json";
import wind from "../apps/web/src/wind.json";
import { capturedBy, createExpedition, distance, environment, finish, formsOf, growthOf, gusting, poiNear, route, step, techniqueOf, walkable, type Command, type Run, type World } from "../packages/game-core/src/index";
import { applyEffect, modOf } from "../packages/game-core/src/index";
import { applyAction, consolidate, defaults, depart, newProfile, nextForms, repairProgress, startForm, validateProfile, type Profile } from "../packages/contracts/src/index";
import { evolution, evolutionsOf, restricted, speciesIds } from "../packages/game-content/src/index";
import { availability, routeOf } from "../packages/game-content/src/availability";
import { normalEncounters, obtainable, restrictedSpecies } from "../packages/game-content/src/encounters";
import { gearList, items } from "../packages/game-content/src/items";
import { lootTables, oddsOf } from "../packages/game-content/src/loot";
import { setupProblem } from "../packages/game-content/src/worlds";

const W = { base, coast, ember, forest, memorial, tide, wind } as unknown as Record<string, World>;
const all = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared", "ember_cleared", "wind_cleared", "tide_cleared"];
const idle: Command = { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 } };
const kinds = (r: Run, k: string) => r.events.filter((e) => e.kind === k);
const solo = (world: World, o: Partial<Parameters<typeof createExpedition>[1]> = {}) => {
  const r = createExpedition(world, { team: [906], flags: all, ...o });
  r.actors = r.actors.filter((a) => a.team === "party");
  r.spawnCd = 1e9;
  return r;
};

describe("C02 — catálogo", () => {
  const list = availability();
  it("toda espécie do elenco tem uma situação; as anunciadas têm caminho real até uma captura, inicial ou evento", () => {
    expect(list.map((x) => x.id)).toEqual(speciesIds);
    for (const x of list.filter((y) => y.status !== "none")) {
      const path = routeOf(x.id);
      expect(path.length, `${x.id}`).toBeGreaterThan(0);
      expect(["starter", "wild", "event"]).toContain(list.find((y) => y.id === path[0])!.status);
      for (let i = 1; i < path.length; i++) expect(evolutionsOf(path[i - 1]).map((b) => b.to)).toContain(path[i]);
    }
    for (const x of list.filter((y) => y.status === "none")) expect(x.reason, `${x.id}`).toBeTruthy();
  });
  it("o total da Pokédex é exatamente o conjunto obtível fora de eventos", () => {
    expect(new Set(list.filter((x) => ["starter", "wild", "evolution"].includes(x.status)).map((x) => x.id))).toEqual(obtainable);
  });
  it("nada restrito é obtível fora de evento, nem por evolução; chefe não sai em sorteio", () => {
    for (const id of obtainable) expect(restricted(id)).toBe(false);
    for (const e of normalEncounters) expect(restrictedSpecies.has(e.species)).toBe(false);
  });
});

describe("C05 — evolução com escolha", () => {
  const ready = (species: number, o = {}) => {
    const r = solo(W.forest, { team: [species], ...o });
    r.actors[0].owed = 1;
    return { r, a: r.actors[0] };
  };
  const split = Number(Object.keys(evolution).find((id) => formsOf(Number(id)).length > 1));
  it("caminho único evolui sozinho; com 'decidir', espera o pedido e não perde o direito", () => {
    const auto = ready(906);
    step(auto.r, idle);
    expect(auto.a.species).toBe(907);
    const ask = ready(906);
    for (let i = 0; i < 600; i++) step(ask.r, { ...idle, holdEvolve: true });
    expect([ask.a.species, growthOf(ask.a)]).toEqual([906, [907]]);
    step(ask.r, { ...idle, holdEvolve: true, evolve: { actor: 1, to: 907 } });
    expect([ask.a.species, ask.a.owed, kinds(ask.r, "evolve").length]).toEqual([907, undefined, 1]);
  });
  it("com mais de um caminho, só o jogador escolhe; forma inválida ou repetida é ignorada", () => {
    const { r, a } = ready(split);
    for (let i = 0; i < 120; i++) step(r, idle);
    expect(a.species).toBe(split);
    step(r, { ...idle, evolve: { actor: 1, to: 906 } });
    expect(a.species).toBe(split);
    const to = formsOf(split)[1];
    step(r, { ...idle, evolve: { actor: 1, to } });
    step(r, { ...idle, evolve: { actor: 1, to } });
    expect([a.species, kinds(r, "evolve").length, r.evolved]).toEqual([to, 1, [to]]);
  });
  it("dois níveis guardados valem duas formas; o direito nunca passa das formas que restam", () => {
    const r = solo(W.forest);
    Object.assign(r, { level: 2 });
    for (const lv of [2, 5]) {
      Object.assign(r, { level: lv, choices: true, offers: ["speed"] });
      step(r, { ...idle, upgrade: 0 });
    }
    const a = r.actors[0];
    expect(a.owed).toBe(2);
    step(r, idle);
    step(r, idle);
    expect([a.species, a.owed]).toEqual([908, undefined]);
    Object.assign(r, { level: 2, choices: true, offers: ["speed"] });
    step(r, { ...idle, upgrade: 0 });
    expect(a.owed).toBeUndefined();
  });
  it("preserva vida relativa, efeitos, equipamento e recarga; caída, só evolui depois de se levantar", () => {
    const { r, a } = ready(906, { gear: ["stone_charm"] });
    Object.assign(a, { hp: 60, skillCd: 2 });
    applyEffect(r, a, "poison");
    step(r, idle);
    expect([a.species, a.maxHp, a.gear, a.hp]).toEqual([907, 132, "stone_charm", 66]);
    expect(a.effects!.map((e) => e.id)).toEqual(["poison"]);
    expect(a.skillCd).toBeCloseTo(2 - 1 / 60);
    const team = solo(W.forest, { team: [906, 909] }),
      down = team.actors[1];
    Object.assign(down, { hp: 0, owed: 1 });
    step(team, idle);
    expect(down.species).toBe(909);
    down.hp = 50;
    step(team, idle);
    expect(down.species).toBe(910);
  });
  it("no coop cada um só evolui a própria criatura", () => {
    const r = createExpedition(W.forest, { team: [906, 909], coop: true, flags: all }),
      [one, two] = r.actors;
    one.owed = two.owed = 1;
    step(r, idle, { 1: { ...idle, holdEvolve: true, evolve: { actor: 2, to: 910 } }, 2: { ...idle, holdEvolve: true } });
    expect([one.species, two.species]).toEqual([906, 909]);
    step(r, idle, { 1: { ...idle, holdEvolve: true }, 2: { ...idle, holdEvolve: true, evolve: { actor: 2, to: 910 } } });
    expect([one.species, two.species]).toEqual([906, 910]);
  });
  it("na base, o caminho escolhido vale para treino e domínio; caminho impossível é recusado", () => {
    const [first, second] = nextForms(split),
      p = { ...newProfile(), collection: [906, split], credits: 100 };
    const trained = applyAction(p, { type: "train", species: split });
    expect(startForm(trained, split)).toBe(first);
    expect(startForm(applyAction(trained, { type: "path", species: split, to: second }), split)).toBe(second);
    expect(() => applyAction(p, { type: "path", species: split, to: 906 })).toThrow("Forma inválida");
    expect(() => applyAction(p, { type: "path", species: 906, to: 907 })).toThrow("um só caminho");
    expect(repairProgress({ paths: { [split]: 906 } }).paths).toEqual({});
  });
});

describe("C06 — eventos em grupo", () => {
  const vigil = () => createExpedition(W.memorial, { team: [906, 909, 912], coop: true, flags: all, eventId: "shadow-vigil" });
  const wake = (r: Run) => {
    r.venture!.stage = 1;
    r.world = { ...r.world, colliders: r.world.colliders.filter((c) => !c.gate) };
    r.opened = ["gate-1"];
    const at = r.world.anchors!.tomb;
    r.actors.filter((a) => a.team === "party").forEach((a, i) => Object.assign(a, { x: at.x - 2 + i * 2, z: at.z + 4, hp: 5000, maxHp: 5000 }));
    step(r, idle, {});
    return r.actors.find((a) => a.boss)!;
  };
  it("a vida do chefe cresce com o grupo e a espécie é só a do evento", () => {
    const alone = createExpedition(W.memorial, { team: [906], flags: all, eventId: "shadow-vigil" }),
      many = vigil();
    expect(wake(many).maxHp).toBeGreaterThan(wake(alone).maxHp * 1.8);
    expect(many.actors.filter((a) => a.species === 802)).toHaveLength(1);
  });
  it("tentativas ao mesmo tempo: uma esfera por vez, e só quem conteve leva", () => {
    const r = vigil(),
      boss = wake(r);
    boss.conquest = { maxHp: 1, chance: 1 };
    const grab = { ...idle, capture: true };
    step(r, idle, { 1: grab, 2: grab, 3: grab });
    expect([r.attempts!.length, r.balls]).toEqual([1, 4]);
    for (let i = 0; i < 100; i++) step(r, idle, {});
    expect(r.pending).toEqual([802]);
    expect([1, 2, 3].map((id) => capturedBy(r, id))).toEqual([[802], [], []]);
    r.pending.push(930);
    expect(capturedBy(r, 3)).toEqual([930]);
  });
  it("quem chama paga; os outros só precisam dos marcos; sala e núcleo recusam o que não cabe", () => {
    const p: Profile = { ...newProfile(), campaignFlags: all, inventory: { veil_essence: 3 } };
    expect(depart(p, "expedition", "shadow-vigil").progress.inventory).toEqual({});
    expect(depart(p, "expedition", "shadow-vigil", false).progress.inventory).toEqual({ veil_essence: 3 });
    expect(() => depart({ ...p, campaignFlags: ["ch1_cleared"] }, "expedition", "shadow-vigil", false)).toThrow("Torre do Véu");
    const s = { world: "memorial", mode: "expedition", contract: "research", eventId: "shadow-vigil" } as const;
    expect(setupProblem(s, all)).toBeUndefined();
    expect(setupProblem(s, ["ch1_cleared"])).toContain("Torre do Véu");
    expect(setupProblem({ ...s, world: "coast" }, all)).toContain("outra região");
  });
});

describe("C07 — ritmo tranquilo e causa da derrota", () => {
  const beaten = (assist: boolean) => {
    const r = createExpedition(W.forest, { team: [906], flags: all, assist, salt: 5 }),
      foe = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    r.actors = [r.actors[0], foe];
    r.spawnCd = 1e9;
    Object.assign(foe, { x: r.actors[0].x + 1, z: r.actors[0].z, hp: 1e6, maxHp: 1e6 });
    for (let i = 0; i < 1200 && !r.result; i++) step(r, idle);
    return { r, foe };
  };
  it("recebe menos dano e rende menos; no coop é ignorado", () => {
    const hard = beaten(false),
      calm = beaten(true),
      sum = (r: Run) => Object.values(r.hurtBy!).reduce((a, b) => a + b, 0);
    expect(sum(calm.r)).toBeLessThan(sum(hard.r) + 1);
    expect(calm.r.result?.ticks ?? 1e9).toBeGreaterThan(hard.r.result!.ticks);
    const gain = (assist: boolean) => {
      const r = solo(W.forest, { assist });
      Object.assign(r, { xp: 100, defeated: 10 });
      return finish(r, "success");
    };
    expect([gain(false).credits, gain(true).credits, gain(true).research, gain(true).assist]).toEqual([40, 28, 70, true]);
    expect(createExpedition(W.forest, { team: [906, 909], coop: true, assist: true }).assist).toBeUndefined();
  });
  it("registra quem feriu a equipe, sem passar da vida que havia", () => {
    const { r, foe } = beaten(false);
    expect(Object.keys(r.hurtBy!)).toContain("s" + foe.species);
    expect(Object.values(r.hurtBy!).reduce((a, b) => a + b, 0)).toBe(100);
  });
});

describe("C08 — mecanismos das incursões", () => {
  const stand = (r: Run, id: string, dz = 1.4) => {
    const p = r.world.pois!.find((x) => x.id === id)!;
    Object.assign(r.actors[0], { x: p.x, z: p.z + dz, hp: 9000, maxHp: 9000 });
    return p;
  };
  const touch = (r: Run, id: string) => {
    stand(r, id);
    if (r.venture!.rest) r.venture!.rest = {};
    step(r, { ...idle, interact: true });
  };
  it("maré: cada nível abre umas passagens e fecha outras, e de qualquer sala dá para voltar", () => {
    const r = solo(W.tide),
      g = (id: string) => walkable(r.world, r.world.gates!.find((x) => x.id === id)!);
    expect([g("gate-w"), g("gate-e"), g("gate-n")]).toEqual([true, false, false]);
    touch(r, "lever-1");
    expect([g("gate-w"), g("gate-e"), g("gate-n")]).toEqual([false, true, true]);
    // Sozinho, quem vira a maré sempre alcança uma alavanca para desvirar.
    for (const [lever, level] of [["lever-1", 0], ["lever-1", 1], ["lever-2", 0], ["lever-2", 1]] as const) {
      const q = solo(W.tide);
      if (level) touch(q, lever);
      const from = q.world.pois!.find((p) => p.id === lever)!;
      expect(route(q.world, { x: from.x, z: from.z + 1.4 }, from).length).toBeGreaterThan(0);
    }
    expect(W.tide.colliders.some((c) => c.gate)).toBe(false);
  });
  it("a água que sobe empurra quem está na passagem, em vez de prender", () => {
    const r = solo(W.tide, { team: [906, 909] }),
      gate = r.world.gates!.find((x) => x.id === "gate-w")!;
    Object.assign(r.actors[1], { x: gate.x, z: gate.z });
    touch(r, "lever-1");
    expect(walkable(r.world, r.actors[1])).toBe(true);
  });
  it("disco gira um quarto por toque e só abre com os três certos", () => {
    const r = solo(W.wind),
      v = r.venture!;
    for (const id of Object.keys(v.want!)) expect(v.turn![id]).not.toBe(v.want![id]);
    for (const id of ["dial-1", "dial-2", "dial-3"]) while (r.venture!.stage === 0 && v.turn![id] !== v.want![id]) touch(r, id);
    expect([v.stage, r.opened]).toEqual([1, ["gate-1"]]);
  });
  it("quatro toques juntos no mesmo disco ou alavanca valem um", () => {
    const team = (world: World, id: string) => {
      const r = createExpedition(world, { team: [906, 909, 912, 906], coop: true, flags: all }),
        p = r.world.pois!.find((x) => x.id === id)!;
      r.actors = r.actors.filter((a) => a.team === "party");
      for (const a of r.actors) Object.assign(a, { x: p.x, z: p.z + 1.2, hp: 9000, maxHp: 9000 });
      return r;
    };
    const press = { ...idle, interact: true },
      everyone = { 1: press, 2: press, 3: press, 4: press };
    const r = team(W.wind, "dial-1"),
      was = r.venture!.turn!["dial-1"];
    step(r, idle, everyone);
    expect(r.venture!.turn!["dial-1"]).toBe((was + 1) % 4);
    const t = team(W.tide, "lever-1");
    step(t, idle, everyone);
    expect(t.venture!.tide).toBe(1);
  });
  it("fissura avisa, fere no ritmo prometido e a válvula cala só as dela", () => {
    const r = solo(W.ember),
      vent = r.world.vents!.find((x) => x.valve === "valve-1")!;
    const blows = () => {
      let n = 0;
      for (let i = 0; i < 600; i++) {
        Object.assign(r.actors[0], { x: vent.x, z: vent.z, hp: 9000, maxHp: 9000 });
        step(r, idle);
        n += (r.blasts || []).filter((b) => b.x === vent.x && b.start === r.tick).length;
        for (const b of r.blasts || []) expect(b.at - b.start).toBe(72);
      }
      return n;
    };
    expect(blows()).toBeGreaterThanOrEqual(2);
    expect(r.hurtBy!.tfire).toBeGreaterThan(0);
    touch(r, "valve-1");
    expect(blows()).toBe(0);
  });
  it("vento empurra só durante a rajada; esquivar atravessa", () => {
    const r = solo(W.wind),
      w = r.world.winds![1],
      a = r.actors[0];
    const drift = (on: boolean, dodge = false) => {
      while (gusting(r, w) !== on) r.tick++;
      Object.assign(a, { x: w.x, z: w.z, dodgeCd: 0, dodgeTime: 0 });
      step(r, { ...idle, move: dodge ? { x: 1, z: 0 } : { x: 0, z: 0 }, dodge });
      if (dodge) Object.assign(a, { z: w.z });
      const z = a.z;
      step(r, dodge ? { ...idle, move: { x: 1, z: 0 } } : idle);
      return Math.abs(a.z - z);
    };
    expect(drift(false)).toBe(0);
    expect(drift(true)).toBeGreaterThan(0.03);
    expect(drift(true, true)).toBe(0);
  });
});

describe("C09 — interiores e cais", () => {
  it("cada porta leva a uma sala com balcão alcançável e devolve à praça", () => {
    for (const id of ["lab", "supply", "clinic"]) {
      const r = solo(W.base),
        me = r.actors[0],
        enter = r.world.pois!.find((p) => p.id === id + "-in")!,
        desk = r.world.pois!.find((p) => p.id === id)!,
        leave = r.world.pois!.find((p) => p.id === id + "-out")!;
      expect(route(r.world, r.world.spawn, enter).length, id).toBeGreaterThan(0);
      expect(route(r.world, r.world.spawn, desk).length, id).toBe(0);
      Object.assign(me, { x: enter.x, z: enter.z });
      step(r, { ...idle, interact: true });
      expect(distance(me, enter.to!)).toBeLessThan(1.5);
      expect(environment(r)).toEqual({ night: 0, rain: false });
      expect(route(r.world, me, desk).length, id).toBeGreaterThan(0);
      Object.assign(me, { x: desk.x, z: desk.z });
      expect(poiNear(r, me)!.kind).toBe(id);
      step(r, { ...idle, interact: true });
      expect(kinds(r, "service").at(-1)!.type).toBe(id);
      Object.assign(me, { x: leave.x, z: leave.z });
      step(r, { ...idle, interact: true });
      expect(route(r.world, me, r.world.spawn).length, id).toBeGreaterThan(0);
    }
  });
  it("cais do porto só embarca com o contrato cumprido, e aí extrai", () => {
    const r = solo(W.coast),
      dock = r.world.pois!.find((p) => p.kind === "dock")!;
    expect(route(r.world, r.world.spawn, dock).length).toBeGreaterThan(0);
    Object.assign(r.actors[0], { x: dock.x, z: dock.z });
    step(r, { ...idle, interact: true });
    expect([r.phase, kinds(r, "ferry_wait").length]).toEqual(["active", 1]);
    r.progress = 1;
    step(r, { ...idle, interact: true });
    expect(r.phase).toBe("extracting");
    for (let i = 0; i < 310; i++) step(r, idle);
    expect(r.result?.outcome).toBe("success");
  });
});

describe("C10 — equipamentos", () => {
  it("cada peça muda algo medível, e só enquanto equipada", () => {
    const with_ = (gear?: string) => solo(W.forest, { gear: [gear] }).actors[0];
    const plain = with_();
    const read = (a: typeof plain) => JSON.stringify([a.maxHp, modOf(a, "speed"), modOf(a, "taken"), modOf(a, "dealt"), modOf(a, "recharge"), techniqueOf(a).range]);
    for (const g of gearList.filter((x) => !x.gear!.ailment && !x.gear!.mendEvery)) expect(read(with_(g.id)), g.id).not.toBe(read(plain));
    const last = (gear?: string) => {
      const r = solo(W.forest, { gear: [gear] });
      applyEffect(r, r.actors[0], "poison");
      applyEffect(r, r.actors[0], "haste");
      return r.actors[0].effects!.map((e) => e.until);
    };
    const [bad, good] = last(),
      [thin, same] = last("veil_thread");
    expect(thin).toBeLessThan(bad);
    expect(same).toBe(good);
    const knot = solo(W.forest, { gear: ["moss_knot"] });
    knot.actors[0].hp = 20;
    for (let i = 0; i < 600; i++) step(knot, idle);
    expect(knot.actors[0].hp).toBe(30);
  });
  it("equipar tira do estoque, trocar devolve, e nada se duplica", () => {
    const p: Profile = { ...newProfile(), inventory: { trail_band: 1, stone_charm: 1 } };
    const on = applyAction(p, { type: "gear", species: 906, item: "trail_band" });
    expect([on.gear, on.inventory]).toEqual([{ 906: "trail_band" }, { stone_charm: 1 }]);
    expect(() => applyAction(on, { type: "sell", item: "trail_band" })).toThrow("Estoque insuficiente");
    expect(() => applyAction(on, { type: "gear", species: 909, item: "trail_band" })).toThrow("Estoque insuficiente");
    expect(() => applyAction(on, { type: "gear", species: 906, item: "trail_band" })).toThrow("Já está em uso");
    const swap = applyAction(on, { type: "gear", species: 906, item: "stone_charm" });
    expect([swap.gear, swap.inventory]).toEqual([{ 906: "stone_charm" }, { trail_band: 1 }]);
    expect(applyAction(swap, { type: "gear", species: 906 })).toMatchObject({ gear: {}, inventory: { trail_band: 1, stone_charm: 1 } });
    expect(() => applyAction(p, { type: "gear", species: 906, item: "oran_berry" })).toThrow();
  });
  it("save: peça de quem saiu da coleção volta ao estoque; opções novas ganham padrão", () => {
    const fixed = repairProgress({ collection: [906], gear: { 906: "trail_band", 909: "stone_charm", 912: "nada" } as Record<number, string>, inventory: { stone_charm: 1 } });
    expect([fixed.gear, fixed.inventory]).toEqual([{ 906: "trail_band" }, { stone_charm: 2 }]);
    const old = newProfile() as unknown as Record<string, unknown> & { settings: Record<string, unknown> };
    delete old.gear;
    delete old.paths;
    delete old.settings.autoEvolve;
    delete old.settings.ambience;
    const loaded = validateProfile(JSON.parse(JSON.stringify(old)));
    expect([loaded.gear, loaded.paths, loaded.settings.autoEvolve, loaded.settings.ambience]).toEqual([{}, {}, defaults.autoEvolve, defaults.ambience]);
  });
  it("toda peça tem origem alcançável, com chance que não muda a das outras raridades", () => {
    const first = consolidate({ ...newProfile(), campaignFlags: all }, { id: "g", outcome: "success", ticks: 1, captured: [], credits: 0, research: 0, damage: 0, defeated: 0, seed: 1, contract: "research", venture: "ember-cave" });
    expect(first.inventory.basalt_hide).toBe(1);
    const biomes = ["forest", "coast", "caldera", "observatory", "memorial", "veil", "echo", "tide", "ember", "wind", "horizon"];
    for (const g of gearList) expect(items[g.id].cost !== undefined || biomes.some((b) => oddsOf("vault", b).some((o) => o.item === g.id)), g.id).toBe(true);
    expect(lootTables.mob.entries.some((e) => items[e.item].gear)).toBe(false);
  });
});
