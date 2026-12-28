import { describe, it, expect } from "vitest";
import {
  CAPTURE_TICKS,
  captureTarget,
  contained,
  createRun,
  distance,
  groundAt,
  nextWaypoint,
  step,
  walkable,
  type World,
} from "../packages/game-core/src/index";
import { terrainHeight } from "../packages/game-core/src/grounding";
import { consolidate, newProfile, validateProfile, type RunResult } from "../packages/contracts/src/index";
import forest from "../apps/web/src/world.json";
import north from "../apps/web/src/forest-12346.json";
import south from "../apps/web/src/forest-12347.json";
import coast from "../apps/web/src/coast.json";
import base from "../apps/web/src/base-ambar.json";
import caldera from "../apps/web/src/caldera.json";
import observatory from "../apps/web/src/observatory.json";

const worlds = [forest, north, south, coast, base, caldera, observatory] as unknown as World[];
const world = worlds[0];
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

function duel(species = [906]) {
  const r = createRun(world, species, "research");
  r.spawnCd = 1e9;
  const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
  r.actors = r.actors.filter((a) => a.team === "party" || a === wild);
  wild.x = r.actors[0].x;
  wild.z = r.actors[0].z - 2.5;
  return { r, wild, player: r.actors[0] };
}
/** Semente cujo próximo sorteio reprova a captura de 90%. */
function failingSeed() {
  for (let i = 1; ; i++)
    if (((Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296 > 0.95) return i;
}

describe("terreno unificado", () => {
  it("reproduz os vértices do campo exportado e interpola entre eles", () => {
    const f = world.terrain!;
    const at = (c: number, r: number) => f.base + (f.data.charCodeAt(r * f.cols + c) - 35) * f.step;
    expect(terrainHeight(f, f.x + 10, f.z + 20)).toBeCloseTo(at(10, 20));
    expect(terrainHeight(f, f.x + 10.5, f.z + 20.5)).toBeCloseTo((at(10, 20) + at(11, 21)) / 2);
  });
  it("cada mundo tem layout próprio, relevo real e campo do tamanho dos limites", () => {
    expect(new Set(worlds.map((w) => w.layout)).size).toBe(7);
    for (const w of worlds) {
      const f = w.terrain!;
      expect(f.data).toHaveLength(f.cols * f.rows);
      const codes = [...f.data].map((c) => c.charCodeAt(0));
      expect((Math.max(...codes) - Math.min(...codes)) * f.step).toBeGreaterThan(0.6);
    }
  });
  it("água e lava bloqueiam; toda ponte atravessa de margem a margem", () => {
    for (const w of worlds) {
      for (const d of w.decks || []) {
        const mid = (d.minX + d.maxX) / 2,
          mz = (d.minZ + d.maxZ) / 2;
        expect(walkable(w, { x: mid, z: mz })).toBe(true);
        if (terrainHeight(w.terrain!, mid, mz) > w.terrain!.water) continue; // cais: só a ponta fica na água
        expect(groundAt(w, { x: mid, z: mz })).toBeGreaterThan(terrainHeight(w.terrain!, mid, mz) + 0.3);
        // Ao lado do tabuleiro o mesmo rio não sustenta ninguém.
        if (!d.arch) continue; // píer e passarela correm junto à margem
        const side = d.axis === "z" ? { x: d.maxX + 0.8, z: mz } : { x: mid, z: d.maxZ + 0.8 };
        expect(walkable(w, side)).toBe(false);
      }
    }
    const d = world.decks![0],
      x = (d.minX + d.maxX) / 2;
    for (let z = d.minZ - 1; z <= d.maxZ + 1; z += 0.25) expect(walkable(world, { x, z })).toBe(true);
  });
  it("ninguém atravessa o riacho a pé fora da ponte", () => {
    const { r, player } = duel();
    r.actors = [player];
    player.x = 6;
    player.z = 9;
    for (let i = 0; i < 240; i++) step(r, { ...idle, move: { x: 0, z: -1 } });
    expect(player.z).toBeGreaterThan(3);
  });
});

describe("todo mapa é jogável de ponta a ponta", () => {
  for (const w of worlds)
    it(`${w.layout}: relíquia, retorno e extração a pé`, () => {
      const r = createRun(w, [906, 909], "research");
      // Aqui se mede o percurso; quanto a região castiga é assunto de `qa:balance`.
      for (const a of r.actors) if (a.team === "party") a.hp = a.maxHp = 500;
      let move = { x: 0, z: 0 };
      for (let t = 0; t < 60 * 90 && !r.result; t++) {
        if (r.choices) {
          step(r, { ...idle, upgrade: 0 });
          continue;
        }
        const p = r.actors.filter((a) => a.team === "party")[r.active],
          goal = r.progress ? w.exit : w.objective,
          near = distance(p, goal);
        if (t % 12 === 0) {
          const to = nextWaypoint(w, p, goal),
            axis = (d: number) => (Math.abs(d) > 0.4 ? Math.sign(d) : 0);
          move = near > 1.8 ? { x: axis(to.x - p.x), z: axis(to.z - p.z) } : { x: 0, z: 0 };
        }
        const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0).sort((a, b) => distance(a, p) - distance(b, p))[0];
        step(r, { move, aim: foe || goal, autoAttack: true, skill: true, dodge: p.hp < 70, interact: near < 2.8 && r.phase === "active" });
        expect(walkable(w, p)).toBe(true);
      }
      expect(r.result?.outcome).toBe("success");
    });
  it("empurrar reto contra uma pedra redonda contorna em vez de grudar", () => {
    const w = { ...world, terrain: undefined, decks: undefined, colliders: [{ x: -2.9, z: 20, r: 0.9, kind: "rock" }] } as World;
    const r = createRun(w, [906], "research");
    r.actors = [r.actors[0]];
    r.spawnCd = 1e9;
    for (let i = 0; i < 180; i++) step(r, { ...idle, move: { x: 0, z: -1 } });
    expect(r.actors[0].z).toBeLessThan(17);
  });
});

describe("captura protegida", () => {
  it("escolhe o selvagem elegível mais próximo em vez de recusar por causa de outro mais perto", () => {
    const { r, wild, player } = duel();
    const strong = { ...wild, id: 90, z: player.z - 1.2 };
    r.actors.push(strong);
    wild.hp = 8;
    expect(captureTarget(r, player)).toBe(wild);
    step(r, { ...idle, capture: true });
    for (let i = 0; i < CAPTURE_TICKS; i++) step(r, idle);
    expect(r.pending).toEqual([wild.species]);
    expect(r.balls).toBe(4);
  });
  it("na falha o alvo fica contido: não age, não sofre dano de ninguém, e volta depois", () => {
    const { r, wild } = duel([906, 909, 912]);
    wild.hp = 20;
    r.rng = failingSeed();
    step(r, { ...idle, capture: true });
    expect(r.balls).toBe(4);
    const { hp, x, z } = wild;
    for (let i = 0; i < CAPTURE_TICKS - 2; i++) {
      // O sorteio só existe no tick do desfecho; até lá nada revela o resultado.
      expect(r.events.some((e) => e.kind === "escape")).toBe(r.tick >= 1 + 82);
      if (r.tick === 82) r.rng = failingSeed();
      step(r, { move: { x: 0, z: 0 }, aim: { x: wild.x, z: wild.z }, attack: true, autoAttack: true, skill: true });
      expect(contained(r, wild)).toBe(true);
    }
    expect([wild.hp, wild.x, wild.z]).toEqual([hp, x, z]);
    for (let i = 0; i < 60; i++) step(r, { move: { x: 0, z: 0 }, aim: { x: wild.x, z: wild.z }, autoAttack: true });
    expect(wild.hp).toBeLessThan(hp);
  });
  it("não gasta segunda esfera no alvo já contido", () => {
    const { r, wild } = duel();
    wild.hp = 20;
    r.rng = failingSeed();
    step(r, { ...idle, capture: true });
    step(r, { ...idle, capture: true });
    expect(r.balls).toBe(4);
    expect(r.events.at(-1)?.type).toBe("sem_alvo");
  });
  it("a escolha de melhoria espera o fim da captura", () => {
    const { r, wild } = duel();
    wild.hp = 4;
    r.xp = 29;
    step(r, { ...idle, capture: true });
    expect(r.choices).toBe(false);
    for (let i = 0; i < CAPTURE_TICKS + 2; i++) step(r, idle);
    expect(r.choices).toBe(true);
  });
});

describe("equipe e progressão", () => {
  it("companheiros cruzam a ponte com o líder sem se empilhar nem entrar na água", () => {
    const { r } = duel([906, 909, 912]);
    r.actors = r.actors.filter((a) => a.team === "party");
    const [lead, ...others] = r.actors;
    for (let i = 0; i < 420; i++) {
      step(r, { ...idle, move: { x: 0, z: lead.z > -5 ? -1 : 0 } });
      for (const a of r.actors) expect(walkable(world, a)).toBe(true);
    }
    expect(lead.z).toBeLessThan(-4);
    for (const a of others) expect(distance(a, lead)).toBeLessThan(5);
    expect(distance(others[0], others[1])).toBeGreaterThan(1);
  });
  it("mirar parado não faz a formação girar", () => {
    const { r } = duel([906, 909, 912]);
    r.actors = r.actors.filter((a) => a.team === "party");
    for (let i = 0; i < 120; i++) step(r, { ...idle, move: { x: 0, z: -1 } });
    for (let i = 0; i < 150; i++) step(r, idle);
    const before = r.actors.map((a) => ({ x: a.x, z: a.z }));
    for (let i = 0; i < 60; i++) step(r, { move: { x: 0, z: 0 }, aim: { x: r.actors[0].x + (i % 2 ? 5 : -5), z: r.actors[0].z }, attack: true });
    r.actors.forEach((a, i) => expect(distance(a, before[i])).toBeLessThan(0.4));
  });
  it("a evolução emite evento no tick seguinte, preserva proporção de vida e posição", () => {
    const { r, player } = duel();
    player.hp = 50;
    Object.assign(r, { level: 2, choices: true, offers: ["speed"] });
    const at = { x: player.x, z: player.z };
    step(r, { ...idle, upgrade: 0 });
    step(r, idle);
    const e = r.events.find((v) => v.kind === "evolve")!;
    expect(e).toMatchObject({ tick: r.tick, from: player.id, amount: 907 });
    expect([player.species, player.maxHp, player.hp]).toEqual([907, 112, 56]);
    expect(player).toMatchObject(at);
  });
});

describe("contratos com o jogador", () => {
  const result: RunResult = { id: "t1", outcome: "success", ticks: 1, captured: [], credits: 0, research: 50, damage: 0, defeated: 0, seed: 1, contract: "research" };
  it("o Tônico de Pesquisa entrega os 20% anunciados na loja, só na extração", () => {
    const p = newProfile();
    expect(consolidate(p, { ...result, tonic: true }).research).toBe(60);
    expect(consolidate(p, { ...result, tonic: true, outcome: "abandon" }).research).toBe(50);
    // Tônico só no estoque, sem ter saído na mochila, não vale.
    expect(consolidate({ ...p, inventory: { research_tonic: 1 } }, result).research).toBe(50);
  });
  it("saves antigos ganham qualidade e contraste padrão; valores inválidos são recusados", () => {
    const old = JSON.parse(JSON.stringify(newProfile()));
    delete old.settings.quality;
    delete old.settings.highContrast;
    expect(validateProfile(old).settings).toMatchObject({ quality: "high", highContrast: false });
    old.settings.quality = "ultra";
    expect(() => validateProfile(old)).toThrow();
  });
});
