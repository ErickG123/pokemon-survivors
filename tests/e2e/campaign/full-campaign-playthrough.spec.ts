import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  projectPoint,
} from "../../drivers/game-driver";

const dist = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z);

test("FULL CAMPAIGN PLAYTHROUGH — perfil novo, base, Cap. 1 completo, extração e desbloqueio Cap. 2", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors = attachErrorCollector(page);

  // 1. Menu principal -> Preparação -> Base & Serviços (NPCs + Clínica)
  await page.goto("/");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();

  await page.getByRole("tab", { name: "Base & Serviços" }).click();
  await page.getByRole("button", { name: "Dra. Helena" }).click();
  await expect(page.getByText(/Coordenadora da Base Âmbar/)).toBeVisible();
  await page.getByRole("button", { name: /Descansar na Clínica/ }).click();

  // 2. Selecionar Missão Cap. 1 + Equipe + Entrar
  await page.getByRole("tab", { name: "Expedição" }).click();
  await page.getByRole("button", { name: /Cap\. 1 · Sinal na Clareira/ }).click();
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await page.getByRole("button", { name: /Entrar na floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();

  // 3. Playthrough real até objetivo -> extração (sem manipulação de estado)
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
  const deadline = Date.now() + 115000;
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
    if (!r) break;
    const player = r.actors.filter((a) => a.team === "party")[r.active];
    if (!player) break;

    const goal = r.progress ? r.world.exit : r.world.objective;
    const next = new Set<string>();
    const stopDist = r.progress ? 2.0 : 0.9;
    if (r.phase !== "extracting" && dist(player, goal) > stopDist) {
      // Follow main trail x=-3 before heading to objective/exit
      const target =
        !r.progress && player.z > -12 && Math.abs(player.x + 3) > 1.5
          ? { x: -3, z: player.z }
          : r.progress && player.z < 20 && Math.abs(player.x + 3) > 1.5
            ? { x: -3, z: player.z }
            : goal;
      if (target.x - player.x > 0.4) next.add("KeyD");
      if (target.x - player.x < -0.4) next.add("KeyA");
      if (target.z - player.z > 0.4) next.add("KeyS");
      if (target.z - player.z < -0.4) next.add("KeyW");
    }
    await syncMove(next);

    if (r.phase !== "extracting" && dist(player, goal) < 2.8 && Date.now() - lastInteract > 800) {
      await page.getByRole("button", { name: /Interagir/ }).click();
      lastInteract = Date.now();
    }

    const wild = r.actors
      .filter((a) => a.team === "wild" && a.hp > 0 && dist(a, player) < 8)
      .sort((a, b) => dist(a, player) - dist(b, player))[0];
    if (wild) {
      if (!r.progress) {
        const pt = await projectPoint(page, wild.x, wild.z);
        if (pt.x > 0 && pt.x < 1280 && pt.y > 0 && pt.y < 720) {
          await page.mouse.move(pt.x, pt.y);
          await page.mouse.down();
          await page.mouse.up();
        }
      }
      await page.keyboard.press("Digit1");
    }
    if (player.hp < 75 && dist(player, goal) > 4) await page.keyboard.press("Space");
    await page.waitForTimeout(150);
  }
  await syncMove(new Set());

  // 4. Resultado -> Retorno -> Desbloqueio Cap. 2 -> Reload
  await expect(page.getByRole("heading", { name: "Extração concluída" })).toBeVisible();
  await page.getByRole("button", { name: "Voltar à base →" }).click();
  await expect(page.getByText(/Missão de Campanha \(1\/5\)/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Cap\. 2 · Bosque das Copas/ })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await expect(page.getByText(/Missão de Campanha \(1\/5\)/)).toBeVisible();

  expect(errors).toEqual([]);
});
