import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  startExpedition,
} from "../../drivers/game-driver";

test("Modos alternativos — Treino, Defesa (Survivors), Sem fim (Endless) e Guardiões (Boss Rush)", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);

  for (const [modeLabel, modeId] of [
    ["Treino", "training"],
    ["Defesa 3m", "survivors"],
    ["Sem fim", "endless"],
    ["Guardiões", "bossrush"],
  ] as const) {
    await startExpedition(page, { mode: modeLabel });
    await page.waitForTimeout(300);
    const state = await getDebugState(page);
    expect(state?.mode).toBe(modeId);
    if (modeId === "bossrush") {
      await expect(page.locator(".bossbar").getByText("Guardião")).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
    await expect(page.getByRole("heading", { name: "Expedição encerrada" })).toBeVisible();
    await page.getByRole("button", { name: "Voltar à base →" }).click();
  }

  expect(errors).toEqual([]);
});
