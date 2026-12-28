import { test, expect } from "@playwright/test";
import { attachErrorCollector, openPreparation } from "../../drivers/game-driver";

test("P121 — abandonar expedição de campanha não desbloqueia Cap. 2 nem concede recompensa de história", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await openPreparation(page);

  await expect(page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Cap\. 2/ })).toHaveCount(0);

  await page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ }).click();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();

  // Pausar e abandonar sem completar objetivo
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Pausa" })).toBeVisible();
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();

  await expect(page.getByRole("heading", { name: /Expedição encerrada|Abandonada|Resultado/i })).toBeVisible();
  await page.getByRole("button", { name: /Preparação|Voltar/ }).first().click();

  // Cap. 2 deve permanecer bloqueado
  await expect(page.getByRole("button", { name: /Cap\. 2/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});
