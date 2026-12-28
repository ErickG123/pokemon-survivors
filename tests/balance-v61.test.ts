import { describe, it, expect } from "vitest";
import { createRun, step, type World } from "../packages/game-core/src/index";
import {
  dodgeProfile,
  estimateSpeciesBalance,
  getAttackProfile,
} from "../packages/game-content/src/progression-v6";
import worldData from "../apps/web/src/world.json";

const world = worldData as unknown as World;
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

describe("V6.1 (P118) — Calibração de alcance, esquiva, captura e balanceamento", () => {
  it.each([
    [909, "ranged", 5.2, 6.4],
    [912, "striker", 4.2, 5.4],
    [906, "mobility", 3.8, 5.0],
    [900, "tank", 3.2, 3.8],
  ] as const)(
    "especie %i possui perfil %s com alcances diferenciados",
    (speciesId, archetype, basicRange, autoRange) => {
      const p = getAttackProfile(speciesId);
      expect(p.archetype).toBe(archetype);
      expect(p.basicRange).toBe(basicRange);
      expect(p.autoRange).toBe(autoRange);
    },
  );

  it("limita rangeBonus no teto de +4m e respeita alcance do arquétipo", () => {
    const r = createRun(world, [900], "research");
    r.rangeBonus = 20;
    const player = r.actors[0];
    const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    // Tank basicRange=3.2 + capped(4)=7.2m -> target at 7.8m must NOT be hit
    wild.x = player.x;
    wild.z = player.z - 7.8;
    const hpBefore = wild.hp;
    step(r, { ...idle, aim: { x: player.x, z: wild.z }, attack: true });
    expect(wild.hp).toBe(hpBefore);
  });

  it("alvo contido não é atacado pelo auto-ataque e volta a ser quando a janela termina", () => {
    const r = createRun(world, [909], "research");
    const player = r.actors[0];
    const wild = r.actors.find((a) => a.team === "wild" && !a.boss)!;
    r.actors = [player, wild];
    r.spawnCd = 1e9;
    wild.x = player.x;
    wild.z = player.z - 3;
    wild.hp = Math.floor(wild.maxHp * 0.6);
    wild.containedUntil = r.tick + 90;
    const hp = wild.hp;
    for (let i = 0; i < 89; i++) step(r, { ...idle, autoAttack: true });
    expect(wild.hp).toBe(hp);
    for (let i = 0; i < 20; i++) step(r, { ...idle, autoAttack: true });
    expect(wild.hp).toBeLessThan(hp);
  });

  it("esquiva alinha 12 ticks de dash, invulnerabilidade e cooldown", () => {
    const r = createRun(world, [906], "research");
    const player = r.actors[0];
    step(r, { ...idle, move: { x: 0, z: -1 }, dodge: true });
    expect(player.dodgeTime).toBeCloseTo(dodgeProfile.durationSeconds, 3);
    expect(player.invulnerable).toBeCloseTo(dodgeProfile.invulnerableSeconds, 3);
    expect(player.dodgeCd).toBe(dodgeProfile.cooldownSeconds);
    for (let i = 0; i < dodgeProfile.durationTicks; i++) step(r, idle);
    expect(player.dodgeTime).toBe(0);
    expect(player.invulnerable).toBeGreaterThan(0);
  });

  it("estimativa de DPS/TTK gera valores finitos para todos os iniciais", () => {
    for (const s of [906, 909, 912]) {
      const m = estimateSpeciesBalance(s, 900);
      expect(m.hitDamage).toBeGreaterThan(0);
      expect(m.dps).toBeGreaterThan(0);
      expect(m.ttkSeconds).toBeGreaterThan(0);
    }
  });
});
