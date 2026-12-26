import { describe, it, expect } from "vitest";
import {
  consolidate,
  newProfile,
  purchaseItem,
  sellItem,
  type RunResult,
} from "../packages/contracts/src/index";
import { createRun, step, type World } from "../packages/game-core/src/index";
import worldData from "../apps/web/src/world.json";

const world = worldData as unknown as World;
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

describe("V6.1 (P120) — Economia, Bolsa, Drops, Loja e Conquistas", () => {
  it("purchaseItem valida créditos, custo negativo e limite de stack", () => {
    let p = { ...newProfile(), credits: 50 };
    p = purchaseItem(p, "capture_orb_plus", -10, 5);
    expect(p.credits).toBe(50);

    p = purchaseItem(p, "capture_orb_plus", 25, 1);
    expect(p.credits).toBe(25);
    expect(p.inventory.capture_orb_plus).toBe(1);

    // At maxStack=1, buying again must be a no-op
    const blockedMax = purchaseItem(p, "capture_orb_plus", 25, 1);
    expect(blockedMax.credits).toBe(25);
    expect(blockedMax.inventory.capture_orb_plus).toBe(1);

    // Insufficient credits
    const poor = purchaseItem({ ...p, credits: 10 }, "field_kit", 40, 5);
    expect(poor.credits).toBe(10);
    expect(poor.inventory.field_kit).toBeUndefined();
  });

  it("sellItem protege itens de missão/chave e remove estoque zerado", () => {
    const p = {
      ...newProfile(),
      credits: 20,
      inventory: { capture_orb_plus: 1, key_observatory: 1, quest_relic: 1 },
    };
    expect(sellItem(p, "key_observatory", 10)).toEqual(p);
    expect(sellItem(p, "quest_relic", 10)).toEqual(p);
    expect(sellItem(p, "capture_orb_plus", -5)).toEqual(p);

    const sold = sellItem(p, "capture_orb_plus", 12);
    expect(sold.credits).toBe(32);
    expect(sold.inventory.capture_orb_plus).toBeUndefined();
  });

  it("consolidate é idempotente por run.id e derrota não consolida lootSatchel", () => {
    const p = newProfile();
    const defeat: RunResult = {
      id: "run-defeat-1",
      outcome: "defeat",
      ticks: 200,
      captured: [930],
      credits: 0,
      research: 4,
      damage: 10,
      defeated: 1,
      seed: 12345,
      contract: "research",
    };
    const afterDefeat = consolidate(p, defeat, undefined, { field_kit: 3 });
    expect(afterDefeat.inventory.field_kit).toBeUndefined();
    expect(afterDefeat.achievements).not.toContain("first_expedition");

    const win: RunResult = {
      ...defeat,
      id: "run-win-1",
      outcome: "success",
      credits: 24,
    };
    const afterWin = consolidate(
      afterDefeat,
      win,
      {
        id: "ch1",
        grantFlag: "ch1_cleared",
        bonusCredits: 30,
        bonusResearch: 15,
        regionId: "forest-01",
      },
      { field_kit: 2 },
    );
    expect(afterWin.inventory.field_kit).toBe(2);
    expect(afterWin.achievements).toContain("first_expedition");
    expect(afterWin.achievements).toContain("first_capture");
    expect(afterWin.achievements).toContain("campaign_ch1");

    // Replay same run id must not duplicate credits, loot, or history
    const replayed = consolidate(afterWin, win, undefined, { field_kit: 2 });
    expect(replayed.credits).toBe(afterWin.credits);
    expect(replayed.inventory.field_kit).toBe(2);
    expect(replayed.history).toHaveLength(afterWin.history.length);
  });

  it("pickup de drop no mundo coleta uma única vez e abastece lootSatchel", () => {
    const r = createRun(world, [906], "research");
    const player = r.actors[0];
    r.drops = [{ id: 999, itemId: "capture_orb_plus", x: player.x, z: player.z }];
    step(r, idle);
    expect(r.lootSatchel?.capture_orb_plus).toBe(1);
    expect(r.drops).toHaveLength(0);
    expect(r.events.some((e) => e.kind === "pickup" && e.to === 999)).toBe(true);

    // Next tick does not duplicate pickup
    step(r, idle);
    expect(r.lootSatchel?.capture_orb_plus).toBe(1);
  });
});
