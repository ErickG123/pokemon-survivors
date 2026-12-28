import { describe, it, expect } from "vitest";
import {
  createExpedition, createRun, distance, finish, OFFER_TICKS, openSpot, step, techniqueOf, walkable, type Command, type Run, type World,
} from "../packages/game-core/src/index";
import {
  applyAction, auditCampaign, consolidate, depart, equippedMove, gainsOf, knownMoves, newProfile, refund, repairProgress, researchBalance, settle, validateProfile, type Profile, type RunResult,
} from "../packages/contracts/src/index";
import { campaignMissions, shopCatalog } from "../packages/game-content/src/campaign";
import { learnsetOf, moves, xpForLevel } from "../packages/game-content/src/moves";
import { speciesIds } from "../packages/game-content/src/index";
import { passiveOf, passiveText } from "../packages/game-content/src/passives";
import { coopModes, missionProblem, playableWorlds, setupProblem, worldOfRegion } from "../packages/game-content/src/worlds";
import { RoomService } from "../apps/api/src/modules/multiplayer/application/room.service";
import forest from "../apps/web/src/world.json";
import north from "../apps/web/src/forest-12346.json";
import south from "../apps/web/src/forest-12347.json";
import coast from "../apps/web/src/coast.json";
import base from "../apps/web/src/base-ambar.json";
import caldera from "../apps/web/src/caldera.json";
import observatory from "../apps/web/src/observatory.json";
import memorial from "../apps/web/src/memorial.json";
import veil from "../apps/web/src/veil.json";
import tide from "../apps/web/src/tide.json";
import ember from "../apps/web/src/ember.json";
import wind from "../apps/web/src/wind.json";
import horizon from "../apps/web/src/horizon.json";
import echo from "../apps/web/src/echo.json";

const worlds = [forest, north, south, coast, base, caldera, observatory, memorial, veil, echo, tide, ember, wind, horizon] as unknown as World[];
const world = worlds[0];
const idle: Command = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };
const m1 = campaignMissions[0];
const win = (extra: Partial<RunResult> = {}): RunResult => ({ id: "r" + Math.random(), outcome: "success", ticks: 900, captured: [], credits: 20, research: 40, damage: 0, defeated: 0, seed: 12345, contract: "research", missionId: m1.id, team: [906], ...extra });

/** Líder e um selvagem parado à frente, sem mais ninguém. */
function duel(species: number, move?: string, gap = 2.5) {
  const r = createExpedition(world, { team: [species], moves: [move] });
  r.spawnCd = 1e9;
  const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!,
    player = r.actors[0];
  r.actors = [player, wild];
  // Água pura não é imune a tipo nenhum.
  Object.assign(wild, { species: 912, x: player.x, z: player.z - gap, hp: 500, maxHp: 500, attackCd: 1e9 });
  return { r, wild, player };
}
/** Técnica do início ao fim: preparação, golpe e voo do projétil. O selvagem fica imóvel. */
function cast(r: Run, wild: { x: number; z: number }) {
  step(r, { ...idle, aim: { x: wild.x, z: wild.z }, skill: true });
  for (let i = 0; i < 80 && (r.actors.some((a) => a.action) || r.shots?.length); i++) {
    for (const a of r.actors) if (a.team === "wild") a.mind = { mode: "alert", until: 1e9, home: { x: a.x, z: a.z } };
    step(r, idle);
  }
}

describe("ST02 — missão vinculada à expedição", () => {
  it("todo mundo jogável corresponde ao manifesto e toda missão aponta para um deles", () => {
    playableWorlds.forEach((w, i) => expect([w.seed, w.biome]).toEqual([worlds[i].seed, worlds[i].biome]));
    for (const m of campaignMissions) expect(worldOfRegion(m.regionId)).toBeGreaterThanOrEqual(0);
  });
  it("trocar qualquer parâmetro impede a partida com a missão", () => {
    const ok = { team: [906], contract: "research" as const, missionId: m1.id };
    expect(createExpedition(world, ok).missionId).toBe(m1.id);
    expect(() => createExpedition(worlds[2], ok)).toThrow("outra região");
    expect(() => createExpedition(worlds[3], ok)).toThrow("Região bloqueada");
    expect(() => createExpedition(world, { ...ok, contract: "defense" })).toThrow("outro contrato");
    expect(() => createExpedition(world, { ...ok, mode: "survivors" })).toThrow("modo Expedição");
    expect(() => createExpedition(worlds[1], { team: [906], contract: "defense", missionId: "m2-bosque-copas" })).toThrow("bloqueada");
    expect(() => createExpedition(world, { ...ok, missionId: "inexistente" })).toThrow("desconhecida");
  });
  it("um resultado forjado ou divergente nunca concede capítulo nem bônus", () => {
    for (const bad of [{ seed: 23456 }, { contract: "defense" }, { mode: "survivors", contract: "defense" }, { mode: "bossrush" }, { outcome: "defeat" as const }, { outcome: "abandon" as const }, { missionId: undefined }, { missionId: "m2-bosque-copas" }]) {
      const p = consolidate(newProfile(), win(bad));
      expect(p.campaignFlags).toEqual([]);
      expect(p.completedMissions).toEqual([]);
      expect(p.credits).toBe(20);
    }
  });
  it("cumprir a missão libera uma vez; repetir não duplica o bônus", () => {
    const once = consolidate(newProfile(), win()),
      twice = consolidate(once, win());
    expect(once.campaignFlags).toEqual(["ch1_cleared"]);
    expect(once.credits).toBe(20 + m1.bonusCredits);
    expect(twice.credits).toBe(once.credits + 20);
    expect(twice.completedMissions).toEqual([m1.id]);
  });
  it("Defesa vencida no mapa de outro capítulo não avança nada, de ponta a ponta no núcleo", () => {
    const r = createExpedition(worlds[1], { team: [906], mode: "survivors", flags: ["ch1_cleared"] });
    r.tick = 180 * 60 - 1;
    step(r, idle);
    expect(r.result).toMatchObject({ outcome: "success", mode: "survivors" });
    const p = consolidate({ ...newProfile(), campaignFlags: ["ch1_cleared"] }, r.result!);
    expect(p.campaignFlags).toEqual(["ch1_cleared"]);
  });
  it("aponta capítulos sem prova no histórico e não retira progresso", () => {
    const suspect = { ...newProfile(), completedMissions: [m1.id], campaignFlags: ["ch1_cleared"], history: [win({ missionId: undefined, seed: 23456 })] };
    expect(auditCampaign(suspect)).toEqual([m1.title]);
    expect(validateProfile(suspect).campaignFlags).toEqual(["ch1_cleared"]);
    expect(auditCampaign({ ...suspect, history: [win({ missionId: undefined })] })).toEqual([]);
  });
  it("desafio pós-campanha paga o bônus anunciado uma vez, só no mapa e modo certos", () => {
    const p = { ...newProfile(), campaignFlags: ["ch5_cleared"] },
      run = win({ missionId: undefined, mode: "bossrush", contract: "defense", seed: 45678 });
    const once = consolidate(p, run);
    expect(once.credits).toBe(110);
    expect(consolidate(once, { ...run, id: "b" }).credits).toBe(130);
    expect(consolidate(p, { ...run, seed: 12345 }).credits).toBe(20);
    expect(consolidate(newProfile(), run).credits).toBe(20);
  });
});

describe("ST03 — suprimentos", () => {
  const stocked = (n: number, wish: number): Profile => ({ ...newProfile(), inventory: { capture_orb_plus: n, field_kit: n, research_tonic: n }, loadout: { capture_orb_plus: wish, field_kit: wish, research_tonic: wish } });
  it.each([[0, 99, 0, 0], [1, 1, 1, 1], [5, 5, 5, 3], [6, 6, 5, 3], [99, 99, 5, 3], [99, 0, 0, 0]])("estoque %i e desejo %i levam %i esferas e %i kits", (stock, wish, orbs, kits) => {
    const { progress, supplies } = depart(stocked(stock, wish));
    expect([supplies.capture_orb_plus || 0, supplies.field_kit || 0]).toEqual([orbs, kits]);
    expect(progress.inventory.capture_orb_plus || 0).toBe(stock - orbs);
    const r = createExpedition(world, { team: [906, 909], supplies: [supplies] });
    expect(r.balls).toBe(5 + orbs * 2);
    for (const a of r.actors.filter((v) => v.team === "party")) expect([a.hp, a.maxHp]).toEqual([100 + kits * 15, 100 + kits * 15]);
  });
  it("cada partida gasta de novo até acabar; treino não gasta", () => {
    let p = stocked(4, 3);
    p = depart(p).progress;
    p = depart(p).progress;
    expect(p.inventory).toEqual({ research_tonic: 2 });
    expect(depart(p, "training")).toEqual({ progress: p, supplies: {} });
  });
  it("devolução repõe exatamente o que saiu", () => {
    const p = stocked(7, 5),
      { progress, supplies } = depart(p);
    expect(refund(progress, supplies).inventory).toEqual(p.inventory);
  });
  it("mochila recusa acima do limite e do estoque; quantidades forjadas não passam", () => {
    const p = stocked(2, 0);
    expect(() => applyAction(p, { type: "carry", item: "capture_orb_plus", quantity: 6 })).toThrow("Só cabem 5");
    expect(() => applyAction(p, { type: "carry", item: "field_kit", quantity: 3 })).toThrow("Estoque insuficiente");
    expect(() => applyAction(p, { type: "carry", item: "field_kit", quantity: -1 })).toThrow();
    expect(() => applyAction(p, { type: "carry", item: "field_kit", quantity: 1e9 })).toThrow();
  });
  it("coleta respeita o limite do estoque e estoque antigo acima dele não encolhe", () => {
    expect(consolidate({ ...newProfile(), inventory: { field_kit: 98 } }, win(), { field_kit: 5 }).inventory.field_kit).toBe(99);
    expect(consolidate({ ...newProfile(), inventory: { field_kit: 140 } }, win(), { field_kit: 5 }).inventory.field_kit).toBe(140);
    expect(validateProfile({ ...newProfile(), inventory: { field_kit: 140, x: -3, y: "9" } }).inventory).toEqual({ field_kit: 140 });
  });
  it("tônico vale só para quem partiu com ele", () => {
    const r = createExpedition(world, { team: [906], supplies: [{ research_tonic: 1 }] });
    r.xp = 100;
    expect(consolidate(newProfile(), finish(r, "success")).research).toBe(120);
    expect(createExpedition(world, { team: [906] }).supplies).toEqual([]);
  });
});

describe("ST06 — aprender, equipar e usar golpes", () => {
  it("XP de expedições ensina o golpe, equipar muda o combate e o save preserva", () => {
    let p = newProfile();
    expect(knownMoves(p, 906)).toEqual(["folhagem"]);
    expect(() => applyAction(p, { type: "equip", species: 906, move: "garra-verde" })).toThrow("ainda não aprendido");
    expect(() => applyAction(p, { type: "equip", species: 906, move: "brasa" })).toThrow("não aprende");
    const before = p;
    while (!knownMoves(p, 906).includes("garra-verde")) p = consolidate(p, win({ missionId: undefined }));
    expect(p.history).toHaveLength(xpForLevel(3) / 40);
    expect(gainsOf(before, p).learned).toEqual([{ species: 906, move: "garra-verde" }]);
    expect(knownMoves(p, 909)).toEqual(["brasa"]);
    p = validateProfile(JSON.parse(JSON.stringify(applyAction(p, { type: "equip", species: 906, move: "garra-verde" }))));
    expect(equippedMove(p, 906)).toBe("garra-verde");
    expect(equippedMove(p, 907)).toBe("garra-verde");

    const a = duel(906),
      b = duel(906, equippedMove(p, 906));
    cast(a.r, a.wild);
    cast(b.r, b.wild);
    expect(b.wild.hp).toBeLessThan(a.wild.hp);
    expect(techniqueOf(b.player).cooldown).toBe(1.2);
    expect(distance(b.wild, b.player)).toBeGreaterThan(distance(a.wild, a.player) + 1);
    expect(b.r.events.find((e) => e.kind === "cast")?.move).toBe("garra-verde");
  });
  it("todo golpe do catálogo é aprendível e tem efeito observável no alcance declarado", () => {
    // Uma espécie que ensine cada golpe basta: o comportamento é do golpe, não de quem o usa.
    const teacher = new Map<string, number>();
    for (const id of speciesIds) for (const l of learnsetOf(id)) if (!teacher.has(l.move)) teacher.set(l.move, id);
    expect(new Set(teacher.keys())).toEqual(new Set(Object.keys(moves)));
    const taught = [...teacher].map(([move, id]) => [id, move] as const);
    for (const [id, move] of taught) {
      const { r, wild, player } = duel(id, move);
      cast(r, wild);
      expect(wild.hp, move).toBeLessThan(500);
      const again = duel(id, move);
      step(again.r, { ...idle, aim: { x: again.wild.x, z: again.wild.z }, skill: true });
      expect(again.player.skillCd, move).toBeCloseTo(techniqueOf({ species: id, move }).cooldown);
      expect(again.wild.hp, move).toBe(500);
      expect(player.skillCd, move).toBeLessThan(techniqueOf({ species: id, move }).cooldown);
      const far = duel(id, move, techniqueOf({ species: id, move }).range + (moves[move].dash || 0) + 0.8);
      cast(far.r, far.wild);
      expect(far.wild.hp, move).toBe(500);
    }
  });
  it("número de alvos e cone vêm do golpe", () => {
    const hits = (species: number, move: string, angles: number[]) => {
      const { r, wild, player } = duel(species, move);
      r.actors = [player, ...angles.map((a, i) => ({ ...wild, id: 50 + i, x: player.x + Math.sin(a) * 2.4, z: player.z - Math.cos(a) * 2.4 }))];
      cast(r, { x: player.x, z: player.z - 3 });
      return r.actors.filter((a) => a.team === "wild" && a.hp < 500).length;
    };
    const fan = [-1.2, -0.6, 0, 0.6, 1.2, Math.PI];
    expect(hits(909, "brasa", fan)).toBe(1);
    expect(hits(909, "onda-calor", fan)).toBe(5);
    expect(hits(930, "polen-calmante", fan)).toBe(6);
  });
  it("avanço respeita colisão e água; evolução e troca não mexem no golpe nem na recarga", () => {
    const { r, wild, player } = duel(912, "impulso-mare");
    r.world = { ...world, colliders: [{ x: player.x, z: player.z - 1.5, r: 0.8, kind: "rock" }] };
    cast(r, wild);
    expect(walkable(r.world, player)).toBe(true);
    const cd = player.skillCd;
    Object.assign(r, { level: 2, choices: true, offers: ["speed"] });
    step(r, { ...idle, upgrade: 0 });
    step(r, idle);
    expect([player.species, player.move]).toEqual([913, "impulso-mare"]);
    expect(player.skillCd).toBeCloseTo(cd - 1 / 60);
  });
  it("save com golpe impossível volta ao inicial; partida recusa golpe de outra linha", () => {
    const p = repairProgress({ rosterMeta: { 906: { permanentXp: 0, level: 9, learnedMoves: ["brasa"], equippedMoves: ["garra-verde"] } } });
    expect(equippedMove(p, 906)).toBe("folhagem");
    expect(p.rosterMeta[906].level).toBe(1);
    expect(() => createExpedition(world, { team: [906], moves: ["brasa"] })).toThrow("incompatível");
  });
});

describe("ST07 — passivas", () => {
  /** Mesma situação e mesma semente, mudando só a espécie que carrega a passiva. */
  it("Passo Ágil anda 10% mais e alcança 1 m a mais só com planta", () => {
    const walk = (id: number) => {
      const { r, player, wild } = duel(id, undefined, 12);
      wild.hp = 0;
      const z = player.z;
      for (let i = 0; i < 30; i++) step(r, { ...idle, move: { x: 0, z: -1 } });
      return z - player.z;
    };
    expect(walk(906) / walk(909)).toBeCloseTo(1.1, 2);
    expect(techniqueOf({ species: 906 }).range).toBe(8);
    expect(techniqueOf({ species: 909 }).range).toBe(9);
  });
  it("Cadência Fluida reduz a recarga; Chama Persistente dobra a queimadura", () => {
    expect(techniqueOf({ species: 912 }).cooldown).toBeCloseTo(1.1 * 0.8);
    const { r, wild } = duel(909);
    for (let i = 0; i < 3000 && !wild.effects?.length; i++) cast(r, wild);
    expect(wild.effects![0].id).toBe("burn");
    expect(wild.effects![0].until - r.tick).toBe(240);
  });
  it("Carapaça reduz dano e enfurece só com metade da vida ou menos", () => {
    const taken = (id: number) => {
      const { r, wild, player } = duel(id, undefined, 1.5);
      Object.assign(wild, { species: 930, attackCd: 0, windup: 0.01 });
      step(r, idle);
      return player.maxHp - player.hp;
    };
    expect(taken(900)).toBeGreaterThan(0);
    expect(taken(900)).toBeLessThan(taken(912));
    const dealt = (hp: number) => {
      const { r, wild, player } = duel(900);
      player.hp = hp;
      cast(r, wild);
      return 500 - wild.hp;
    };
    expect(dealt(51)).toBe(dealt(100));
    expect(dealt(50) / dealt(100)).toBeCloseTo(1.2, 1);
  });
  it("passiva não vale para selvagens da mesma espécie", () => {
    const { r, wild } = duel(909);
    const as = (species: number) => {
      Object.assign(wild, { species, hp: 500 });
      Object.assign(r.actors[0], { cooldown: 0 });
      step(r, { ...idle, aim: { x: wild.x, z: wild.z }, attack: true });
      for (let i = 0; i < 30; i++) step(r, idle);
      return 500 - wild.hp;
    };
    // 906 selvagem não ganha velocidade nem redução; o dano depende só dos atributos.
    expect(as(906)).toBeGreaterThan(0);
    expect(passiveOf(900).taken).toBe(0.75);
    const guardian = as(900);
    expect(guardian).toBe(Math.max(1, Math.round(12 * (0.55 + 45 / (45 + 95 + 25)) * 0.5)));
  });
  it("Ramo Sereno cura o mais ferido, respeita o máximo e o intervalo", () => {
    const { r, wild, player } = duel(930);
    const ally = { ...player, id: 40, species: 912, hp: 20 };
    r.actors.push(ally);
    cast(r, wild);
    expect(ally.hp).toBe(26);
    player.skillCd = 0;
    cast(r, wild);
    expect(ally.hp).toBe(26);
    ally.hp = ally.maxHp - 2;
    Object.assign(player, { skillCd: 0, mendAt: 0 });
    cast(r, wild);
    expect(ally.hp).toBe(ally.maxHp);
    const miss = duel(930, undefined, 11);
    miss.player.hp = 50;
    cast(miss.r, miss.wild);
    expect(miss.player.hp).toBe(50);
  });
  it("toda espécie jogável tem descrição com número tirado da regra", () => {
    for (const id of [906, 909, 912, 900, 902, 930]) expect(passiveText(passiveOf(id))).toMatch(/\d/);
    expect(passiveText(passiveOf(907))).toBe(passiveText(passiveOf(906)));
  });
});

describe("ST08 — pesquisa", () => {
  it("gastar reduz o saldo, nunca o total; compra repetida e saldo curto são recusados", () => {
    let p = { ...newProfile(), research: 60 };
    p = applyAction(p, { type: "report", biome: "forest" });
    expect([p.research, researchBalance(p), p.reports]).toEqual([60, 30, ["forest"]]);
    expect(() => applyAction(p, { type: "report", biome: "forest" })).toThrow("já concluído");
    expect(() => applyAction(p, { type: "report", biome: "coast" })).toThrow("bloqueada");
    expect(() => applyAction({ ...p, campaignFlags: ["ch1_cleared", "ch2_cleared"] }, { type: "report", biome: "coast" })).toThrow("Pesquisa insuficiente");
    expect(() => applyAction({ ...p, research: 999 }, { type: "report", biome: "caldera" })).toThrow("bloqueada");
    expect(() => applyAction(p, { type: "report", biome: "constructor" })).toThrow();
    p = applyAction(p, { type: "study", species: 906 });
    expect([researchBalance(p), p.rosterMeta[906].permanentXp]).toEqual([0, 40]);
    expect(() => applyAction(p, { type: "study", species: 906 })).toThrow("insuficiente");
  });
  it("estudo leva ao golpe e para de ser vendido quando não há o que aprender", () => {
    let p = { ...newProfile(), research: 1000 };
    for (let i = 0; i < 3; i++) p = applyAction(p, { type: "study", species: 909 });
    expect(knownMoves(p, 909)).toContain("onda-calor");
    expect(() => applyAction(p, { type: "study", species: 909 })).toThrow("já conhece");
  });
  it("save antigo mantém o total inteiro como saldo", () => {
    const old = JSON.parse(JSON.stringify({ ...newProfile(), research: 77 }));
    for (const k of ["researchSpent", "loadout", "reports", "completedChallenges"]) delete old[k];
    expect(researchBalance(validateProfile(old))).toBe(77);
  });
});

describe("ST09 — preparo clínico", () => {
  it("custa créditos, sai uma vez e levanta o primeiro que cair", () => {
    let p: Profile = { ...newProfile(), credits: 25 };
    p = applyAction(p, { type: "buy", item: "clinic_prep" });
    expect(() => applyAction(p, { type: "buy", item: "clinic_prep" })).toThrow("já está pronto");
    const out = depart(p);
    expect(out.supplies).toEqual({ clinic_prep: 1 });
    expect(depart(out.progress).supplies).toEqual({});
    const r = createExpedition(world, { team: [906], supplies: [out.supplies] }),
      wild = r.actors.find((a) => a.team === "wild" && !a.boss)!,
      player = r.actors[0];
    r.actors = [player, wild];
    r.spawnCd = 1e9;
    const strikeDown = () => {
      Object.assign(player, { hp: 1, invulnerable: 0 });
      // Água pura não é imune a tipo nenhum.
  Object.assign(wild, { species: 912, x: player.x, z: player.z - 1.5, attackCd: 0, windup: 0.01, hp: 36 });
      step(r, idle);
    };
    strikeDown();
    expect(player.hp).toBe(40);
    expect(r.result).toBeUndefined();
    expect(r.events.some((e) => e.kind === "revive")).toBe(true);
    strikeDown();
    expect(r.result?.outcome).toBe("defeat");
  });
});

describe("ST10 — pedestal da relíquia", () => {
  it.each(worlds.map((w) => [w.layout!, w] as const))("%s: ninguém sobe, por nenhum lado, nem esquivando", (_, w) => {
    const plinth = w.colliders.find((c) => c.kind === "relic")!;
    expect(distance(plinth, w.objective)).toBe(0);
    expect(walkable(w, w.objective)).toBe(false);
    let sides = 0;
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        from = { x: w.objective.x + Math.cos(a) * 2.6, z: w.objective.z + Math.sin(a) * 2.6 };
      if (!walkable(w, from)) continue;
      sides++;
      const r = createRun(w, [906]);
      r.actors = [r.actors[0]];
      r.spawnCd = 1e9;
      Object.assign(r.actors[0], from);
      let closest = 9;
      for (let i = 0; i < 90; i++) {
        const p = r.actors[0];
        step(r, { ...idle, move: { x: w.objective.x - p.x, z: w.objective.z - p.z }, dodge: i % 10 === 0 });
        closest = Math.min(closest, distance(p, w.objective));
      }
      expect(closest).toBeGreaterThanOrEqual(plinth.r + 0.44);
      // De qualquer lado que se chegue, a investigação está ao alcance.
      step(r, { ...idle, interact: true });
      expect(r.progress).toBe(1);
    }
    expect(sides).toBeGreaterThan(8);
  });
  it.each(worlds.map((w) => [w.layout!, w] as const))("%s: o guardião nasce ao lado, em chão livre", (_, w) => {
    const boss = createRun(w, [906]).actors.find((a) => a.boss)!;
    // Base segura e lugares de incursão não têm guardião solto: o chefe deles é uma etapa.
    if (["base", "memorial", "veil", "echo", "tide", "ember", "wind", "horizon"].includes(w.layout!)) return expect(boss).toBeUndefined();
    expect(walkable(w, boss)).toBe(true);
    expect(distance(boss, w.objective)).toBeLessThan(3);
    expect(walkable(w, openSpot(w, w.objective))).toBe(true);
  });
});

describe("ST05 — cooperação no núcleo e na sala", () => {
  const setup = { coop: true, team: [906, 909] };
  const levelled = () => {
    const r = createExpedition(world, setup);
    r.actors = r.actors.filter((a) => a.team === "party");
    r.spawnCd = 1e9;
    r.xp = 30;
    step(r, idle, { 1: idle, 2: idle });
    return r;
  };
  it("cada jogador recebe a própria oferta e a luta não para", () => {
    const r = levelled(),
      [a, b] = r.actors;
    expect(r.choices).toBe(false);
    expect([a.offers?.length, b.offers?.length]).toEqual([1, 1]);
    const tick = r.tick,
      offer = a.offers![0];
    step(r, idle, { 1: { ...idle, offer: offer.id, upgrade: 1 }, 2: idle });
    expect(r.tick).toBe(tick + 1);
    expect(a.upgrades).toEqual({ [offer.options[1]]: 1 });
    expect(b.upgrades).toBeUndefined();
    // Resposta repetida, de oferta alheia ou fora da lista não vale.
    step(r, idle, { 1: { ...idle, offer: offer.id, upgrade: 0 }, 2: { ...idle, offer: offer.id, upgrade: 0 } });
    step(r, idle, { 1: idle, 2: { ...idle, offer: b.offers![0].id, upgrade: 7 } });
    expect(a.upgrades).toEqual({ [offer.options[1]]: 1 });
    expect(b.upgrades).toBeUndefined();
  });
  it("sem resposta no prazo vale a primeira opção, uma vez", () => {
    const r = levelled(),
      b = r.actors[1],
      first = b.offers![0].options[0];
    for (let i = 0; i <= OFFER_TICKS; i++) step(r, idle, { 1: idle, 2: idle });
    expect(b.upgrades).toEqual({ [first]: 1 });
    expect(b.offers).toEqual([]);
  });
  it("suprimentos: esferas somam ao grupo, kit e preparo só a quem levou", () => {
    const r = createExpedition(world, { ...setup, supplies: [{ capture_orb_plus: 2, field_kit: 1 }, { clinic_prep: 1 }] });
    expect(r.balls).toBe(9);
    expect(r.actors.slice(0, 2).map((a) => [a.maxHp, a.breath || 0])).toEqual([[115, 0], [100, 1]]);
  });
  it("quem fica sem comando acompanha o grupo e não trava a extração", () => {
    const r = createExpedition(world, setup);
    r.actors = r.actors.filter((a) => a.team === "party");
    r.spawnCd = 1e9;
    r.progress = 1;
    const [a, b] = r.actors;
    Object.assign(a, world.exit);
    Object.assign(b, { x: a.x + 6, z: a.z - 8 });
    step(r, idle, { 1: { ...idle, interact: true } });
    for (let i = 0; i < 310; i++) step(r, idle, { 1: idle });
    expect(r.result?.outcome).toBe("success");
    expect(distance(a, b)).toBeLessThan(5);
  });
  it("coleta fica com quem pegou", () => {
    const r = createExpedition(world, setup),
      b = r.actors[1];
    r.drops = [{ id: 9, itemId: "field_kit", x: b.x + 1.5, z: b.z }];
    step(r, idle, { 1: idle, 2: idle });
    expect(r.lootBy).toEqual({ 2: { field_kit: 1 } });
  });
  it("anfitrião só escolhe o que existe e está liberado; missão individual", () => {
    const s = { world: "forest", mode: "expedition" as const, contract: "research" as const };
    expect(setupProblem({ ...s, world: "caldera" }, [])).toMatch("bloqueada");
    expect(setupProblem({ ...s, world: "atlantida" }, [])).toMatch("desconhecida");
    expect(setupProblem({ ...s, mode: "endless" }, [])).toMatch("indisponível");
    expect(setupProblem({ ...s, world: "coast" }, ["ch1_cleared"])).toMatch("Conclua o Capítulo 2");
    expect(setupProblem({ ...s, world: "forest-12347", missionId: m1.id }, [])).toMatch("outra região");
    expect(setupProblem({ ...s, missionId: m1.id }, [])).toBeUndefined();
    expect(coopModes).not.toContain("training");
    const m2 = campaignMissions[1],
      facts = win({ missionId: m2.id, seed: 12346, contract: "defense" });
    expect(missionProblem(m2.id, facts, ["ch1_cleared"])).toBeUndefined();
    expect(settle({ ...newProfile(), campaignFlags: ["ch1_cleared"] }, facts).campaignFlags).toContain("ch2_cleared");
    expect(settle(newProfile(), facts).campaignFlags).toEqual([]);
  });
  it("sala: só o anfitrião muda a sessão, e a mudança exige nova prontidão", async () => {
    const svc = new RoomService(),
      { code } = svc.createRoom("a", 906, true);
    svc.joinRoom(code, "b", 909);
    svc.readyRoom(code, "b", true);
    const coastSetup = { world: "coast", mode: "expedition" as const, contract: "defense" as const };
    expect(() => svc.setupRoom(code, "b", coastSetup, [])).toThrow("anfitrião");
    expect(() => svc.setupRoom(code, "a", coastSetup, [])).toThrow("bloqueada");
    const info = svc.setupRoom(code, "a", coastSetup, ["ch1_cleared", "ch2_cleared"]);
    expect(info.setup.world).toBe("coast");
    expect(info.members.map((m) => m.ready)).toEqual([false, false]);
    expect(() => svc.setupRoom(code, "a", { ...coastSetup, world: "observatory" }, [])).toThrow("bloqueada");
    expect(() => svc.joinRoom(code, "c", 930)).toThrow("Espécie inválida");
    await svc.shutdown();
  });
});

describe("ST11 — vitórias sem adversário", () => {
  it("a base segura recusa modos de combate e oferece alvo de treino", () => {
    const b = worlds[4];
    for (const mode of ["survivors", "bossrush", "endless"] as const) expect(() => createExpedition(b, { team: [906], mode })).toThrow("não tem combate");
    expect(() => createExpedition(b, { team: [906], contract: "defense" })).toThrow("não tem combate");
    expect(createExpedition(b, { team: [906], mode: "training" }).actors.some((a) => a.team === "wild")).toBe(true);
    expect(setupProblem({ world: "base-ambar", mode: "bossrush", contract: "defense" }, [])).toMatch("não tem combate");
  });
  it("ficar no ponto de nascimento não pula ondas de guardiões", () => {
    const r = createExpedition(world, { team: [906], mode: "bossrush" });
    let met = 1;
    for (let i = 0; i < 6 && !r.result; i++) {
      Object.assign(r.actors[0], { x: world.spawn.x, z: world.spawn.z - 8, hp: 100 });
      for (const a of r.actors) if (a.team === "wild") a.hp = 0;
      step(r, idle);
      if (r.actors.some((a) => a.team === "wild" && a.hp > 0)) met++;
    }
    expect(met).toBe(3);
    expect(r.result?.outcome).toBe("success");
  });
});

it("catálogo de suprimentos: levar nunca passa do estoque possível", () => {
  for (const i of shopCatalog) expect(i.carryMax).toBeLessThanOrEqual(i.stockMax);
});
