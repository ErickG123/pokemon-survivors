import { test, expect } from "@playwright/test";
import { attachErrorCollector } from "../../drivers/game-driver";

test("Menu e navegação — título, configurações, remapeamento, manual e créditos", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Iniciar expedição" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute("data-world-ready", "forest");

  // Settings: graphics (reducedMotion), audio, control remapping, reset
  await page.getByRole("button", { name: "Configurações" }).click();
  const reduced = page.getByLabel("Reduzir movimento");
  await reduced.check();
  await expect(page.locator("main")).toHaveAttribute("data-reduced", "true");
  await page.getByLabel("Ataque automático").check();
  await page.getByLabel("Volume dos efeitos").fill("0.8");

  // Remap dodge to KeyB and test duplicate key rejection
  const dodgeBtn = page.locator("button", { hasText: /^Espaço$/ });
  await dodgeBtn.focus();
  await page.keyboard.press("KeyB");
  await expect(page.locator("button", { hasText: /^B$/ })).toBeVisible();

  await page.locator("button", { hasText: /^B$/ }).focus();
  await page.keyboard.press("KeyW");
  await expect(page.getByText("Tecla já utilizada")).toBeVisible();

  await page.getByRole("button", { name: "Restaurar opções" }).click();
  await expect(page.locator("button", { hasText: /^Espaço$/ })).toBeVisible();
  await page.getByRole("button", { name: "← Voltar à base" }).click();

  // Manual & Credits (from hub)
  await page.getByRole("button", { name: "Manual" }).click();
  await page.getByRole("button", { name: "Créditos" }).click();
  await expect(page.getByText(/CC BY-NC 4\.0/)).toBeVisible();
  await page.getByRole("button", { name: "← Voltar à base" }).click();

  // Locked regions show requirement
  await expect(page.getByRole("button", { name: /Vila da Caldeira/ })).toBeDisabled();
  await expect(page.getByRole("button", { name: /Observatório Esquecido/ })).toBeDisabled();

  expect(errors).toEqual([]);
});
