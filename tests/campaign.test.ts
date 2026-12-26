import { describe, it, expect } from "vitest";
import {
  regions,
  isRegionUnlocked,
  validateWorldGraph,
} from "../packages/game-content/src/world-graph";
import {
  campaignMissions,
  availableMissions,
  validateCampaignGraph,
  shopCatalog,
} from "../packages/game-content/src/campaign";
import { lessons } from "../packages/game-content/src/lessons";
import {
  buildManualPages,
  searchManual,
} from "../packages/game-content/src/manual";
import {
  newProfile,
  validateProfile,
  consolidate,
  purchaseItem,
  completeLesson,
  type RunResult,
} from "../packages/contracts/src/index";

describe("V2/V3 — Mundo, Campanha, Economia, Lições e Manual", () => {
  it("valida grafo de regiões sem ciclos órfãos ou portais inválidos", () => {
    expect(validateWorldGraph()).toEqual([]);
    expect(isRegionUnlocked(regions[0], [])).toBe(true);
    const coast = regions.find((r) => r.id === "coast-01")!;
    expect(isRegionUnlocked(coast, [])).toBe(false);
    expect(isRegionUnlocked(coast, ["ch2_cleared"])).toBe(true);
  });

  it("valida grafo de campanha de 5 capítulos e desbloqueio progressivo", () => {
    expect(validateCampaignGraph()).toEqual([]);
    expect(campaignMissions).toHaveLength(5);
    expect(availableMissions([]).map((m) => m.id)).toEqual(["m1-base-sinal"]);
    expect(availableMissions(["ch1_cleared"]).map((m) => m.id)).toContain(
      "m2-bosque-copas",
    );
  });

  it("consolida missão apenas em extração válida e sem duplicação", () => {
    const base = newProfile();
    const mission = campaignMissions[0];
    const defeat: RunResult = {
      id: "run-defeat-1",
      outcome: "defeat",
      ticks: 300,
      captured: [930],
      credits: 0,
      research: 5,
      damage: 40,
      defeated: 1,
      seed: 12345,
      contract: "research",
    };
    const afterDefeat = consolidate(base, defeat, mission);
    expect(afterDefeat.campaignFlags).toEqual([]);
    expect(afterDefeat.completedMissions).toEqual([]);

    const win: RunResult = {
      ...defeat,
      id: "run-win-1",
      outcome: "success",
      credits: 24,
      research: 30,
    };
    const afterWin = consolidate(afterDefeat, win, mission);
    expect(afterWin.campaignFlags).toContain("ch1_cleared");
    expect(afterWin.completedMissions).toContain("m1-base-sinal");
    expect(afterWin.credits).toBe(24 + mission.bonusCredits);
    expect(consolidate(afterWin, win, mission)).toBe(afterWin);
  });

  it("protege carteira e limite de estoque nas compras e migra perfil V1 antigo", () => {
    const oldV1 = {
      version: 1,
      credits: 40,
      research: 10,
      collection: [906, 909, 912],
      team: [906],
      history: [],
      settings: newProfile().settings,
      trained: [],
      tutorial: false,
    };
    const migrated = validateProfile(oldV1);
    expect(migrated.campaignFlags).toEqual([]);
    expect(migrated.inventory).toEqual({});

    const item = shopCatalog[0];
    const bought = purchaseItem(migrated, item.id, item.cost, item.maxStack);
    expect(bought.credits).toBe(40 - item.cost);
    expect(bought.inventory[item.id]).toBe(1);
    // Insufficient credits
    const bought2 = purchaseItem(bought, item.id, item.cost, item.maxStack);
    expect(bought2.credits).toBe(40 - item.cost * 2);
    const blocked = purchaseItem(bought2, item.id, item.cost, item.maxStack);
    expect(blocked).toBe(bought2);
  });

  it("possui 12 lições idempotentes e manual offline com filtro de spoilers", () => {
    expect(lessons).toHaveLength(12);
    const p1 = completeLesson(newProfile(), "move");
    expect(p1.lessonsCompleted).toEqual(["move"]);
    expect(completeLesson(p1, "move")).toBe(p1);

    const pages = buildManualPages();
    expect(pages.length).toBeGreaterThanOrEqual(10);
    // Boss page hidden before ch1_cleared
    expect(searchManual("furia", []).some((p) => p.id === "chefes-guardioes")).toBe(false);
    expect(searchManual("furia", ["ch1_cleared"]).some((p) => p.id === "chefes-guardioes")).toBe(true);
    // Accent-insensitive search
    expect(searchManual("extracao", []).length).toBeGreaterThan(0);
    expect(searchManual("xyz-inexistente-999", [])).toEqual([]);
  });
});
