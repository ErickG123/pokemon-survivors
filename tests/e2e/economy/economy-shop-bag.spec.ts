import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  slow,
  waypoint,
  openPreparation,
} from "../../drivers/game-driver";

const dist = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z);

test("P120 — loja bloqueia sem saldo, permite compra após expedição real, venda na bolsa e persistência", async ({
  page,
}) => {
  test.setTimeout(120000 * slow);
  const errors = attachErrorCollector(page);
  await openPreparation(page);

  // 1. Perfil novo tem 0 créditos -> botão de compra desabilitado e bolsa vazia
  await page.getByRole("tab", { name: "Base & Serviços" }).click();
  await expect(page.getByText(/Créditos disponíveis:\s*0/)).toBeVisible();
  await expect(page.getByRole("button", { name: "25 créd." }).first()).toBeDisabled();
  await page.getByRole("tab", { name: "Bolsa & Conquistas" }).click();
  await expect(page.getByText(/Bolsa vazia/)).toBeVisible();

  // 2. Conclua Cap. 1 via controles reais para obter créditos legítimos
  await page.getByRole("tab", { name: "Expedição" }).click();
  await page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ }).click();
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await page.getByRole("button", { name: /Entrar na floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();

  const keys = ["KeyW", "KeyA", "KeyS", "KeyD"] as const;
  let held = new Set<string>();
  const syncMove = async (next: Set<string>) => {
    for (const k of keys) {
      if (next.has(k) && !held.has(k)) await page.keyboard.down(k);
      if (!next.has(k) && held.has(k)) await page.keyboard.up(k);
    }
    held = next;
  };

  let lastInteract = 0;
  const deadline = Date.now() + 90000 * slow;
  while (Date.now() < deadline) {
    if (await page.getByRole("heading", { name: "Extração concluída" }).isVisible()) {
      break;
    }
    if (await page.getByRole("heading", { name: "Escolha uma melhoria" }).isVisible()) {
      await syncMove(new Set());
      await page.evaluate(() =>
        (document.querySelector(".dialog button") as HTMLButtonElement | null)?.click(),
      );
      continue;
    }
    const r = await getDebugState(page);
    if (!r || r.phase === "result") break;
    const player = r.actors.filter((a) => a.team === "party")[r.active];
    if (!player) break;

    if (
      player.skillCd === 0 &&
      r.actors.some((a) => a.team === "wild" && a.hp > 0 && dist(a, player) < 6)
    ) {
      await page.keyboard.press("KeyQ");
    }

    const goal = r.progress ? r.world.exit : r.world.objective;
    const target = await waypoint(page, goal);
    const next = new Set<string>();
    const stopDist = r.progress ? 2.0 : 0.9;
    if (r.phase !== "extracting" && dist(player, goal) > stopDist) {
      if (target.x - player.x > 0.4) next.add("KeyD");
      if (target.x - player.x < -0.4) next.add("KeyA");
      if (target.z - player.z > 0.4) next.add("KeyS");
      if (target.z - player.z < -0.4) next.add("KeyW");
    }
    await syncMove(next);

    if (r.phase !== "extracting" && dist(player, goal) < 2.8 && Date.now() - lastInteract > 800) {
      // A escolha de melhoria pode abrir entre a leitura do estado e o clique: desiste e reavalia.
      await page.getByRole("button", { name: /Interagir/ }).click({ timeout: 1500 }).catch(() => undefined);
      lastInteract = Date.now();
    }
    await page.waitForTimeout(120);
  }
  await syncMove(new Set());
  await expect(page.getByRole("heading", { name: "Extração concluída" })).toBeVisible();
  await page.getByRole("button", { name: /Voltar à base/ }).click();

  // 3. Com créditos legítimos (>= 25), compre Esfera Extra, verifique na bolsa, venda e recarregue
  await page.getByRole("tab", { name: "Base & Serviços" }).click();
  const creditsBeforeText = await page.locator("p", { hasText: "Créditos disponíveis:" }).innerText();
  const creditsBefore = Number(creditsBeforeText.match(/Créditos disponíveis:\s*(\d+)/)?.[1] ?? 0);
  expect(creditsBefore).toBeGreaterThanOrEqual(25);

  await page.getByRole("button", { name: "25 créd." }).first().click();
  await expect(page.getByText("Adquirido: Kit de Primeiros Socorros")).toBeVisible();

  await page.getByRole("tab", { name: "Bolsa & Conquistas" }).click();
  await expect(page.getByText(/Kit de Primeiros Socorros ×[1-9]/)).toBeVisible();
  await page.getByRole("button", { name: /Vender \(\+12 créd\.\)/ }).first().click();
  await expect(
    page.getByText(new RegExp(`Créditos:\\s*${creditsBefore - 13}`)),
  ).toBeVisible();

  await page.waitForTimeout(300);
  await page.reload();
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("tab", { name: "Base & Serviços" }).click();
  await expect(
    page.getByText(new RegExp(`Créditos disponíveis:\\s*${creditsBefore - 13}`)),
  ).toBeVisible();

  expect(errors).toEqual([]);
});
