import { test, expect } from "@playwright/test";
import {
  abandon,
  attachErrorCollector,
  getDebugState,
  play,
  slow,
  openPreparation,
} from "../../drivers/game-driver";

test("P120 — loja bloqueia sem saldo, permite compra após expedição real, venda na bolsa e persistência", async ({
  page,
}) => {
  test.setTimeout(120000 * slow);
  const errors = attachErrorCollector(page);
  await openPreparation(page);

  // 1. Perfil novo tem 0 créditos -> botão de compra desabilitado e bolsa vazia
  await page.getByRole("tab", { name: "Serviços" }).click();
  await page.getByRole("button", { name: "Marta" }).click();
  const wallet = async () => Number((await page.locator(".wallet span").first().innerText()).match(/\d+/)![0]);
  expect(await wallet()).toBe(0);
  const pick = (item: string) => page.getByRole("option", { name: new RegExp(item.replace("+", "\\+")) }).click();
  await pick("Kit de Primeiros Socorros");
  await expect(page.getByRole("button", { name: "Comprar Kit de Primeiros Socorros" })).toBeDisabled();
  await expect(page.getByText("Créditos insuficientes")).toBeVisible();
  await page.getByRole("tab", { name: "Bolsa" }).click();
  await expect(page.getByText(/A bolsa está vazia/)).toBeVisible();

  // 2. Conclua Cap. 1 via controles reais para obter créditos legítimos
  for (let tries = 1; ; tries++) {
    expect(tries, "tentativas do Cap. 1").toBeLessThanOrEqual(3);
    await page.getByRole("tab", { name: "Expedição" }).click();
    await page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ }).click();
    if (tries === 1) await page.getByRole("button", { name: "Fuecoco" }).click();
    await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
    await expect(page.getByLabel("Barra de ações")).toBeVisible();
    await play(page);
    if (await page.getByRole("heading", { name: "Extração concluída" }).isVisible()) break;
    await page.getByRole("button", { name: /Voltar à base/ }).click();
  }
  await expect(page.getByRole("heading", { name: "Extração concluída" })).toBeVisible();
  await page.getByRole("button", { name: /Voltar à base/ }).click();

  // 3. Com créditos legítimos (>= 25), compre Esfera Extra, verifique na bolsa, venda e recarregue
  await page.getByRole("tab", { name: "Serviços" }).click();
  const creditsBefore = await wallet();
  expect(creditsBefore).toBeGreaterThanOrEqual(40);
  await page.getByRole("button", { name: "Marta" }).click();
  await pick("Kit de Primeiros Socorros");
  await page.getByRole("button", { name: "Comprar Kit de Primeiros Socorros" }).click();
  await expect(page.getByText("Adquirido: Kit de Primeiros Socorros")).toBeVisible();
  expect(await wallet()).toBe(creditsBefore - 25);

  await page.getByRole("tab", { name: "Bolsa" }).click();
  await pick("Kit de Primeiros Socorros");
  await page.getByRole("button", { name: "Vender por 12 créditos" }).click();
  expect(await wallet()).toBe(creditsBefore - 13);

  // 4. Mochila: a esfera comprada entra na saída, é gasta uma vez e não volta na próxima
  await page.getByRole("tab", { name: "Serviços" }).click();
  await page.getByRole("button", { name: "Marta" }).click();
  await pick("Esfera de Campo+");
  await page.getByRole("button", { name: "Comprar Esfera de Campo+" }).click();
  await page.getByRole("tab", { name: "Expedição" }).click();
  const orbs = page.getByLabel(/Esfera de Campo\+: \d na mochila/);
  const less = page.getByRole("button", { name: "Levar menos: Esfera de Campo+" });
  while (await less.isEnabled()) await less.click();
  await page.getByRole("button", { name: "Levar mais: Esfera de Campo+" }).click();
  await expect(orbs).toHaveText("1");
  const stock = async () => Number((await page.locator(".supplyRow", { hasText: "Esfera de Campo+" }).innerText()).match(/(\d+) no estoque/)![1]);
  const had = await stock();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
  expect((await getDebugState(page))!.balls).toBe(7);
  await abandon(page);
  if (had > 1) expect(await stock()).toBe(had - 1);
  else await expect(orbs).toHaveCount(0);
  if (had > 1) while (await less.isEnabled()) await less.click();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
  expect((await getDebugState(page))!.balls).toBe(5);
  await abandon(page);

  // 5. Pesquisa ganha em campo vira relatório de habitat
  await page.getByRole("tab", { name: "Pesquisa" }).click();
  await page.getByRole("button", { name: "Concluir · 30 pesquisa" }).click();
  await expect(page.getByText(/Comuns \(\d+\):/)).toBeVisible();

  await page.waitForTimeout(300);
  await page.reload();
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("tab", { name: "Serviços" }).click();
  await expect.poll(wallet).toBe(creditsBefore - 13 - 15);

  expect(errors).toEqual([]);
});
