import { describe, it, expect } from "vitest";
import {
  consolidate,
  newProfile,
  applyAction,
  type Action,
  type RunResult,
} from "../packages/contracts/src/index";
import { createRun, step, type World } from "../packages/game-core/src/index";
import worldData from "../apps/web/src/world.json";

const world = worldData as unknown as World;
const idle = { move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } };

describe("V6.1 (P120) — Economia, Bolsa, Drops, Loja e Conquistas", () => {
  const attempt = (p: ReturnType<typeof newProfile>, a: Action) => () => applyAction(p, a);

  it("compra valida créditos, quantidade e limite de estoque", () => {
    let p = { ...newProfile(), credits: 50 };
    for (const quantity of [0, -1, 1.5, Number.NaN, Infinity]) expect(attempt(p, { type: "buy", item: "field_kit", quantity })).toThrow("Quantidade inválida");
    p = applyAction(p, { type: "buy", item: "field_kit" });
    expect(p.credits).toBe(25);
    expect(p.inventory.field_kit).toBe(1);
    expect(attempt({ ...p, credits: 10 }, { type: "buy", item: "field_kit" })).toThrow("Créditos insuficientes");
    expect(attempt({ ...p, credits: 999, inventory: { field_kit: 99 } }, { type: "buy", item: "field_kit" })).toThrow("Estoque cheio");
  });

  it("venda recusa itens desconhecidos, serviço e estoque ausente; estoque zerado some", () => {
    const p = { ...newProfile(), credits: 20, inventory: { capture_orb_plus: 1, key_observatory: 1, clinic_prep: 1 } };
    expect(attempt(p, { type: "sell", item: "key_observatory" })).toThrow("Item desconhecido");
    expect(attempt(p, { type: "sell", item: "clinic_prep" })).toThrow("não é revendido");
    expect(attempt(p, { type: "sell", item: "capture_orb_plus", quantity: 2 })).toThrow("Estoque insuficiente");
    const sold = applyAction(p, { type: "sell", item: "capture_orb_plus" });
    expect(sold.credits).toBe(27);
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
    const afterDefeat = consolidate(p, defeat, { field_kit: 3 });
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
      { ...win, missionId: "m1-base-sinal" },
      { field_kit: 2 },
    );
    expect(afterWin.inventory.field_kit).toBe(2);
    expect(afterWin.achievements).toContain("first_expedition");
    expect(afterWin.achievements).toContain("first_capture");
    expect(afterWin.achievements).toContain("campaign_ch1");

    // Replay same run id must not duplicate credits, loot, or history
    const replayed = consolidate(afterWin, { ...win, missionId: "m1-base-sinal" }, { field_kit: 2 });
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
