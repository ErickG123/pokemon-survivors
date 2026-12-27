import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  startExpedition,
} from "../../drivers/game-driver";

test("WO-06 — revisão visual da floresta piloto (trilha curva, ponte, ruína e ausência de faixa inferior)", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await startExpedition(page);

  await page.screenshot({
    path: "docs/qa/v6.1/world-overhaul/pilot-forest-spawn.png",
  });

  // Caminhar para o norte pela trilha curva até próximo à ponte/ruína
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(2600);
  await page.keyboard.up("KeyW");

  const st = await getDebugState(page);
  expect(st!.actors[0].z).toBeLessThan(20);
  await page.screenshot({
    path: "docs/qa/v6.1/world-overhaul/pilot-forest-trail.png",
  });

  expect(errors).toEqual([]);
});
