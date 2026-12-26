import { describe, it, expect } from "vitest";
import {
  supportAt,
  spriteCenterOffset,
} from "../packages/game-core/src/grounding";
import sprites from "../packages/game-content/data/sprites.json";
import { createRun, step } from "../packages/game-core/src/index";
import world from "../apps/web/src/world.json";
import type { World } from "../packages/game-core/src/index";
import { walkable } from "../packages/game-core/src/index";
import { groundingTrack } from "../packages/game-core/src/grounding-track";
describe("apoio dos sprites", () => {
  it("usa a altura da superfície caminhável", () => {
    expect(supportAt({ x: -3, z: 0 })).toBe(-0.025);
    expect(supportAt({ x: 10, z: 20 })).toBe(-0.05);
  });
  it("compensa o centro da sombra em ambos os eixos da câmera", () => {
    expect(
      spriteCenterOffset(24, 48, { x: 12, y: 28, width: 22, height: 8 }, 0.1),
    ).toEqual({ right: 0, up: 0.4 });
    const o = spriteCenterOffset(
      24,
      48,
      { x: 10, y: 20, width: 12, height: 4 },
      0.2,
    );
    expect(o.right).toBeCloseTo(0.4);
    expect(o.up).toBeCloseTo(-0.8);
  });
  it("acompanha a rampa e os degraus da pista Blender e rejeita a água", () => {
    const h = (x: number) => supportAt({ x, z: 0 }, groundingTrack.surfaces);
    expect(h(-5)).toBeCloseTo(-0.05);
    expect(h(-2)).toBeCloseTo(0.35);
    expect(h(1)).toBeCloseTo(0.75);
    expect(h(5.5)).toBeCloseTo(0.55);
    expect(h(6.5)).toBeCloseTo(0.35);
    expect(h(7.5)).toBeCloseTo(0.15);
    expect(h(8.5)).toBeCloseTo(-0.05);
    expect(walkable(groundingTrack, { x: 10, z: 0 })).toBe(false);
    expect(walkable(groundingTrack, { x: 0, z: 4 })).toBe(false);
  });
  it("valida todas as âncoras por direção e quadro", () => {
    for (const s of Object.values(sprites.species))
      for (const a of Object.values(s.animations)) {
        expect(a.anchors).toHaveLength(8);
        expect(a.durations).toHaveLength(a.frames);
        for (const row of a.anchors) {
          expect(row).toHaveLength(a.frames);
          for (const p of row) {
            expect(p.x).toBeGreaterThanOrEqual(0);
            expect(p.x).toBeLessThanOrEqual(a.width);
            expect(p.y).toBeGreaterThanOrEqual(0);
            expect(p.y).toBeLessThanOrEqual(a.height);
            expect(p.width).toBeGreaterThan(0);
            expect(p.height).toBeGreaterThan(0);
          }
        }
      }
  });
  it("mantém companheiros em posições distintas durante movimento diagonal", () => {
    const r = createRun(world as unknown as World, [906, 909, 912]);
    for (let i = 0; i < 180; i++)
      step(r, { move: { x: 1, z: -1 }, aim: { x: 1, z: -1 } });
    const p = r.actors.filter((a) => a.team === "party");
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++)
        expect(Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z)).toBeGreaterThan(1);
  });
});
