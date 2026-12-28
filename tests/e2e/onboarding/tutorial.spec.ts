import { test, expect } from "@playwright/test";
import { attachErrorCollector, holdUntil, startExpedition } from "../../drivers/game-driver";

test("Onboarding — interações reais, pular dica, 12 lições e persistência", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await startExpedition(page, { addMember: "Fuecoco" });

  // Tutorial hint appears for new profile and advances/dismisses
  await expect(page.getByText(/Siga a trilha/)).toBeVisible();
  // A dica só avança quando o núcleo registra que o jogador andou.
  await holdUntil(page, "KeyW", (s) => s.actors[0].z < s.world.spawn.z - 2.5);
  await expect(page.locator(".tutorialHint")).toContainText("2/7");
  await page.getByRole("button", { name: "Dispensar" }).click();
  await expect(page.locator(".tutorialHint")).toHaveCount(0);

  // Pause -> Abandon -> Return -> Check 12 lessons & idempotent completion
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
  await page.getByRole("button", { name: "Voltar à base →" }).click();
  await page.getByRole("button", { name: "Manual" }).click();
  await page.getByRole("button", { name: /Lições \(1\/12\)/ }).click();

  const markBtn = page.getByRole("button", { name: "Marcar revisão" }).first();
  await markBtn.click();
  await expect(page.getByRole("button", { name: /Lições \(2\/12\)/ })).toBeVisible();
  await page.waitForTimeout(150);

  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: "Manual" }).click();
  await expect(page.getByRole("button", { name: /Lições \(2\/12\)/ })).toBeVisible();

  expect(errors).toEqual([]);
});
