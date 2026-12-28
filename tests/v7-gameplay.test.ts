import { describe, it, expect } from "vitest";
import {
  captureCheck, CAPTURE_RANGE, mergeEvents, wire, createExpedition, distance, nextWaypoint, poiNear, SAMPLE_XP, sees, step, techniqueOf, walkable, type Actor, type Command, type Run, type World,
} from "../packages/game-core/src/index";
import { finish } from "../packages/game-core/src/index";
import { foeOf, foeScale, riskOf } from "../packages/game-content/src/foes";
import { getAttackProfile } from "../packages/game-content/src/progression-v6";
import { consolidate, newProfile } from "../packages/contracts/src/index";
import forest from "../apps/web/src/world.json";
import north from "../apps/web/src/forest-12346.json";
import south from "../apps/web/src/forest-12347.json";
import coast from "../apps/web/src/coast.json";
import base from "../apps/web/src/base-ambar.json";
import caldera from "../apps/web/src/caldera.json";
import observatory from "../apps/web/src/observatory.json";

const worlds = [forest, north, south, coast, base, caldera, observatory] as unknown as World[];
/** Campo aberto: sem relevo, água nem obstáculos além dos do caso. */
const open = (colliders: World["colliders"] = []): World => ({ ...worlds[0], terrain: undefined, decks: undefined, pois: [], colliders });
const idle: Command = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };
const flags = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared"];

function duel(species: number, foe = 930, gap = 2.5, colliders: World["colliders"] = [], team = [species]) {
  const r = createExpedition(open(colliders), { team });
  r.spawnCd = 1e9;
  const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!,
    player = r.actors[0];
  r.actors = r.actors.filter((a) => a.team === "party" || a === wild);
  Object.assign(wild, { species: foe, x: player.x, z: player.z - gap, hp: 400, maxHp: 400, capturable: true });
  const still = () => (wild.mind = { mode: "alert", until: 1e9, home: { x: wild.x, z: wild.z } });
  const hunt = () => (wild.mind = { mode: "hunt", until: 0, home: { x: wild.x, z: wild.z } });
  still();
  return { r, wild, player, still, hunt };
}
const run = (r: Run, n: number, c: Command = idle) => {
  for (let i = 0; i < n; i++) step(r, c);
};
const seen = (r: Run, kind: string) => r.events.filter((e) => e.kind === kind);

describe("P134 — golpes no tempo", () => {
  it("dano sai no tick declarado, uma vez, com a mesma identidade do lançamento", () => {
    const { r, wild, player } = duel(906);
    step(r, { ...idle, aim: wild, skill: true });
    const windup = techniqueOf(player).windup;
    run(r, windup - 1);
    expect(wild.hp).toBe(400);
    step(r, idle);
    expect(wild.hp).toBeLessThan(400);
    const hits = seen(r, "hit").filter((e) => e.from === player.id && e.type === "grass");
    expect(hits).toHaveLength(1);
    expect(hits[0].cast).toBe(seen(r, "windup")[0].cast);
    expect(hits[0].cast).toBe(seen(r, "cast")[0].cast);
  });
  it("segurar o botão não empilha lançamentos nem gasta duas recargas", () => {
    const { r, wild } = duel(909);
    run(r, 100, { ...idle, aim: wild, skill: true, attack: true, autoAttack: true });
    expect(seen(r, "cast").filter((e) => e.move === "brasa")).toHaveLength(1);
  });
  it("esquivar durante a preparação cancela o golpe e devolve a recarga", () => {
    const { r, wild, player } = duel(909);
    step(r, { ...idle, aim: wild, skill: true });
    step(r, { ...idle, move: { x: 1, z: 0 }, dodge: true });
    expect(player.action).toBeUndefined();
    expect(player.skillCd).toBeLessThanOrEqual(0.3);
    run(r, 60);
    expect(seen(r, "cast")).toHaveLength(0);
    expect(wild.hp).toBe(400);
  });
  it("projétil leva tempo, para na pedra e não acerta quem está atrás dela", () => {
    const free = duel(909, 930, 6);
    step(free.r, { ...idle, aim: free.wild, skill: true });
    run(free.r, techniqueOf(free.player).windup);
    expect(free.r.shots).toHaveLength(1);
    expect(free.wild.hp).toBe(400);
    run(free.r, 30);
    expect(free.wild.hp).toBeLessThan(400);
    const { r, wild, player } = duel(909, 930, 6, [{ x: worlds[0].spawn.x, z: worlds[0].spawn.z - 3, r: 1, kind: "rock" }]);
    expect(sees(r.world, player, wild)).toBe(false);
    step(r, { ...idle, aim: wild, skill: true });
    run(r, 60);
    expect(wild.hp).toBe(400);
    expect(seen(r, "fizzle")).toHaveLength(1);
  });
  it("golpe de perto e auto-ataque também respeitam a parede; pedestal baixo não barra", () => {
    const wall = (kind: string) => [{ x: worlds[0].spawn.x, z: worlds[0].spawn.z - 1.5, r: 0.8, kind }];
    const blocked = duel(906, 930, 3, wall("rock"));
    run(blocked.r, 120, { ...idle, aim: blocked.wild, autoAttack: true, skill: true });
    expect(blocked.wild.hp).toBe(400);
    expect(seen(blocked.r, "windup").every((e) => !!e.move)).toBe(true);
    const low = duel(906, 930, 3, wall("relic"));
    run(low.r, 30, { ...idle, aim: low.wild, autoAttack: true });
    expect(low.wild.hp).toBeLessThan(400);
  });
  it("quem cai no meio da preparação não acerta", () => {
    const { r, wild, player } = duel(906, 930, 2.5, [], [906, 909]);
    step(r, { ...idle, aim: wild, skill: true });
    player.hp = 0;
    run(r, 20);
    expect(seen(r, "cast").filter((e) => e.from === player.id)).toHaveLength(0);
  });
});

describe("P133 — selvagens com intenção", () => {
  it("não percebe de longe nem através de parede; perto, avisa antes de caçar", () => {
    const { r, wild, player } = duel(906, 930, 14);
    wild.mind = undefined;
    run(r, 200);
    expect(wild.mind!.mode).toBe("idle");
    expect(distance(wild, { x: player.x, z: player.z - 14 })).toBeLessThan(4.5);
    Object.assign(wild, { x: player.x, z: player.z - 7 });
    wild.mind!.home = { x: wild.x, z: wild.z };
    step(r, idle);
    expect(wild.mind!.mode).toBe("alert");
    expect(seen(r, "alert")).toHaveLength(1);
    run(r, 30);
    expect(wild.mind!.mode).toBe("hunt");
  });
  it("contorna um muro em vez de empurrar contra ele", () => {
    const x = worlds[0].spawn.x,
      z = worlds[0].spawn.z - 5,
      wall = Array.from({ length: 9 }, (_, i) => ({ x: x - 4 + i, z, r: 0.75, kind: "ruin" }));
    const { r, wild, player, hunt } = duel(906, 930, 9, wall);
    player.maxHp = player.hp = 5000;
    hunt();
    run(r, 60 * 8);
    expect(distance(wild, player)).toBeLessThan(2.6);
  });
  it("longe de casa, desiste e volta", () => {
    const { r, wild, player, hunt } = duel(906, 930, 3);
    hunt();
    wild.mind!.home = { x: wild.x, z: wild.z - 12 };
    Object.assign(player, { x: wild.x + 5, z: wild.z + 20 });
    run(r, 60);
    expect(wild.mind!.mode).toBe("return");
    expect(distance(wild, wild.mind!.home)).toBeLessThan(11);
  });
  it("golpe corpo a corpo avisado erra quem saiu e acerta quem ficou", () => {
    const go = (leave: boolean) => {
      const { r, wild, player, hunt } = duel(906, 930, 1.6);
      hunt();
      wild.attackCd = 0;
      step(r, idle);
      expect(wild.attack?.kind).toBe("slam");
      run(r, 60, leave ? { ...idle, move: { x: 0, z: 1 } } : idle);
      return 100 - player.hp;
    };
    expect(go(false)).toBeGreaterThan(0);
    expect(go(true)).toBe(0);
  });
  it("Fuecoco selvagem atira de longe, e a esquiva atravessa o tiro", () => {
    const go = (dodge: boolean) => {
      const { r, wild, player, hunt } = duel(906, 909, 6);
      hunt();
      step(r, idle);
      expect(wild.attack?.kind).toBe("shot");
      for (let i = 0; i < 140; i++) {
        const near = r.shots?.some((s) => s.team === "wild" && distance(s, player) < 1.6);
        step(r, { ...idle, move: dodge && near ? { x: 0, z: -1 } : { x: 0, z: 0 }, dodge: dodge && near });
        if (seen(r, "spit").length > 1) break;
      }
      return 100 - player.hp;
    };
    expect(go(false)).toBeGreaterThan(0);
    expect(go(true)).toBe(0);
  });
  it("Sprigatito selvagem investe em linha, acerta uma vez e para na parede", () => {
    const { r, wild, player, hunt } = duel(909, 906, 4);
    hunt();
    step(r, idle);
    expect(wild.attack?.kind).toBe("charge");
    run(r, 75);
    expect(seen(r, "hit").filter((e) => e.from === wild.id && e.to === player.id)).toHaveLength(1);
    expect(walkable(r.world, wild)).toBe(true);
  });
  it("o risco da região muda vida e dano, sem afetar a equipe", () => {
    const hp = worlds.map((w) => createExpedition(w, { team: [906], flags }).actors.find((a) => a.boss)?.maxHp);
    expect(hp).toEqual([180, 225, 225, 270, undefined, 315, 360]);
    expect(riskOf("observatory")).toBe(5);
    expect(foeScale(5).damage).toBeGreaterThan(foeScale(1).damage);
    expect(createExpedition(worlds[6], { team: [906], flags }).actors[0].maxHp).toBe(100);
    expect(foeOf(907).style).toBe(foeOf(906).style);
  });
  it("em grupo o guardião aguenta mais; sozinho, não muda", () => {
    const boss = (n: number) => createExpedition(worlds[0], { team: [906, 909, 912, 906].slice(0, n), coop: n > 1 }).actors.find((a) => a.boss)!.maxHp;
    expect([boss(1), boss(2), boss(4)]).toEqual([180, 288, 504]);
  });
  it("golpe à distância existe só para os arquétipos que o descrevem", () => {
    expect(getAttackProfile(909).basicShot).toBeGreaterThan(0);
    expect(getAttackProfile(906).basicShot).toBeUndefined();
  });
});

describe("P135 — captura em etapas", () => {
  const weak = (hp = 100, gap = 2.5, colliders: World["colliders"] = [], foe = 930) => {
    const d = duel(906, foe, gap, colliders);
    d.wild.hp = hp;
    return d;
  };
  const luck = (r: Run, low: boolean) => {
    for (let i = 1; ; i++) if (((Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296 > 0.95 !== low) return (r.rng = i);
  };
  it("cada recusa diz o motivo e não custa nada", () => {
    const cases: [string, () => ReturnType<typeof weak>][] = [
      ["hp_alto", () => weak(300)],
      ["longe", () => weak(100, CAPTURE_RANGE + 1)],
      ["obstruido", () => weak(100, 4, [{ x: worlds[0].spawn.x, z: worlds[0].spawn.z - 2, r: 0.9, kind: "rock" }])],
      ["especie_exclusiva", () => { const d = weak(); d.wild.capturable = false; return d; }],
      ["sem_alvo", () => weak(100, 12)],
    ];
    for (const [why, make] of cases) {
      const { r } = make();
      step(r, { ...idle, capture: true });
      expect(seen(r, "capture_reject")[0]?.type, why).toBe(why);
      expect([r.balls, r.attempts?.length || 0], why).toEqual([5, 0]);
    }
    const empty = weak();
    empty.r.balls = 0;
    step(empty.r, { ...idle, capture: true });
    expect(seen(empty.r, "capture_reject")[0].type).toBe("sem_esferas");
  });
  it("um custo no lançamento, um desfecho no fim, e nada antes disso", () => {
    for (const low of [true, false]) {
      const { r, wild, still } = weak(200);
      step(r, { ...idle, capture: true });
      run(r, 80);
      expect([r.balls, r.pending.length, seen(r, "capture").length, seen(r, "escape").length]).toEqual([4, 0, 0, 0]);
      luck(r, low);
      run(r, 40);
      still();
      expect([r.balls, r.pending.length, seen(r, low ? "capture" : "escape").length]).toEqual([4, low ? 1 : 0, 1]);
      expect(wild.hp > 0).toBe(!low);
      expect(r.attempts).toEqual([]);
      // Depois da falha o alvo volta a ser elegível.
      if (!low) expect(captureCheck(r, r.actors[0]).reason).toBeUndefined();
    }
  });
  it("com um terço da vida a captura é certa em qualquer sorteio", () => {
    const { r } = weak(130);
    step(r, { ...idle, capture: true });
    run(r, 81);
    luck(r, false);
    run(r, 3);
    expect(r.pending).toHaveLength(1);
  });
  it("dois jogadores no mesmo alvo: uma tentativa, uma esfera", () => {
    const r = createExpedition(open(), { team: [906, 909], coop: true }),
      wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    r.actors = [...r.actors.slice(0, 2), wild];
    r.spawnCd = 1e9;
    Object.assign(wild, { x: r.actors[0].x + 0.7, z: r.actors[0].z - 2, hp: 10 });
    step(r, idle, { 1: { ...idle, capture: true }, 2: { ...idle, capture: true } });
    expect([r.balls, r.attempts!.length]).toEqual([4, 1]);
  });
  it("sair com tentativa em aberto expira sem registrar nada", () => {
    const { r } = weak(10);
    step(r, { ...idle, capture: true });
    const result = finish(r, "success");
    expect(result.captured).toEqual([]);
    expect(r.attempts).toEqual([]);
  });
  it("estado reproduzível: a mesma semente e os mesmos comandos dão o mesmo fim", () => {
    const play = () => {
      const { r } = weak(200, 3, [], 906);
      step(r, { ...idle, capture: true });
      run(r, 300, { ...idle, move: { x: 1, z: 0.3 }, autoAttack: true, skill: true });
      return JSON.stringify([r.actors, r.pending, r.balls, r.rng]);
    };
    expect(play()).toBe(play());
  });
});

describe("P131 — pontos de interação", () => {
  it.each(worlds.map((w) => [w.layout!, w] as const))("%s: pontos alcançáveis a pé, separados e fora da entrada", (_, w) => {
    const pois = w.pois!;
    const main = pois.filter((p) => ["clinic", "lab", "supply", "training", "cache", "sample"].includes(p.kind));
    expect(main.map((p) => p.kind).sort()).toEqual(w.biome === "base" ? ["clinic", "lab", "supply", "training"] : ["cache", "sample", "sample", "sample"]);
    for (const p of pois) {
      expect(walkable(w, p)).toBe(true);
      expect(distance(p, w.exit)).toBeGreaterThan(4.5);
      // Coletas podem ficar mais juntas, desde que nunca disputem a mesma tecla.
      for (const q of pois) if (q !== p) expect(distance(p, q)).toBeGreaterThan(main.includes(p) && main.includes(q) ? 5 : 2.5);
      const at = { ...w.spawn };
      for (let i = 0; i < 400 && distance(at, p) > 0.8; i++) Object.assign(at, nextWaypoint(w, at, p));
      expect(distance(at, p)).toBeLessThan(0.8);
    }
  });
  it("amostra rende pesquisa e baú rende suprimento, cada um uma vez", () => {
    const r = createExpedition(worlds[0], { team: [906] }),
      p = r.actors[0];
    r.actors = [p];
    r.spawnCd = 1e9;
    const pois = worlds[0].pois!.filter((v) => v.kind === "sample" || v.kind === "cache");
    for (const poi of pois) {
      Object.assign(p, { x: poi.x, z: poi.z });
      expect(poiNear(r, p)?.id).toBe(poi.id);
      step(r, { ...idle, interact: true });
      if (r.choices) step(r, { ...idle, upgrade: 0 });
      step(r, { ...idle, interact: true });
    }
    expect(r.xp).toBe(3 * SAMPLE_XP);
    const drawn = Object.values(r.lootSatchel!).reduce((a, b) => a + b, 0);
    expect(drawn).toBeGreaterThanOrEqual(2);
    expect(seen(r, "cache").reduce((n, e) => n + e.amount!, 0)).toBe(drawn);
    expect(r.opened).toHaveLength(4);
    const lost = consolidate(newProfile(), finish(structuredClone(r), "defeat"), r.lootSatchel);
    expect(lost.inventory).toEqual({});
    expect(consolidate(newProfile(), finish(r, "success"), r.lootSatchel).inventory).toEqual(r.lootSatchel);
  });
  it("prédio da base abre o serviço quantas vezes for preciso, sem mexer na saída", () => {
    const w = worlds[4],
      r = createExpedition(w, { team: [906] }),
      clinic = w.pois!.find((p) => p.kind === "clinic")!;
    Object.assign(r.actors[0], { x: clinic.x, z: clinic.z });
    step(r, { ...idle, interact: true });
    step(r, { ...idle, interact: true });
    expect(seen(r, "service").map((e) => e.type)).toEqual(["clinic", "clinic"]);
    expect([r.xp, r.opened, r.lootSatchel]).toEqual([0, undefined, undefined]);
  });
});

describe("P140 — eventos em rede", () => {
  it("juntar janelas sucessivas reproduz a lista do servidor, sem repetir nem perder", () => {
    const { r, wild } = duel(906);
    let known: Run["events"] = [];
    for (let i = 1; i <= 400; i++) {
      step(r, { ...idle, aim: wild, autoAttack: true, skill: true });
      if (i % 6) continue;
      const packet = JSON.parse(JSON.stringify(wire(r)));
      expect(packet.world ?? packet.actors[1].mind).toBeUndefined();
      known = mergeEvents(known, packet);
      expect(known).toEqual(JSON.parse(JSON.stringify(r.events.filter((e) => e.tick > r.tick - 180))));
    }
  });
});

describe("P139 — regras de fim de modo", () => {
  it("no Cap. 5 a relíquia só responde depois do guardião", () => {
    const r = createExpedition(worlds[6], { team: [906], missionId: "m5-observatorio", flags }),
      boss = r.actors.find((a) => a.boss)!;
    r.actors = [r.actors[0], boss];
    r.spawnCd = 1e9;
    Object.assign(boss, { attackCd: 1e9, skillCd: 1e9 });
    Object.assign(r.actors[0], { x: worlds[6].objective.x, z: worlds[6].objective.z + 2 });
    step(r, { ...idle, interact: true });
    expect([r.progress, seen(r, "sealed").length]).toEqual([0, 1]);
    boss.hp = 0;
    step(r, { ...idle, interact: true });
    expect(r.progress).toBe(1);
  });
  it.each(["survivors", "bossrush"] as const)("%s não pode ser encerrado pela extração", (mode) => {
    const r = createExpedition(worlds[0], { team: [906], mode });
    r.defeated = 9;
    Object.assign(r.actors[0], worlds[0].exit);
    r.actors.forEach((a: Actor) => a.team === "wild" && (a.attackCd = 1e9));
    run(r, 5, { ...idle, interact: true });
    expect(r.phase).toBe("active");
  });
});
