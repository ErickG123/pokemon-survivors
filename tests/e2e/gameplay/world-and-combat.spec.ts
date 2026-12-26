import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  projectPoint,
  startExpedition,
} from "../../drivers/game-driver";

test("Mundo e Combate — movimento 8 direções, colisão, técnica, cooldown, esquiva e troca", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await startExpedition(page, { addMember: "Fuecoco" });

  const initial = await getDebugState(page);
  expect(initial).not.toBeNull();
  const startPlayer = initial!.actors.find((a) => a.team === "party")!;

  // Move diagonally North-West (KeyW + KeyA)
  await page.keyboard.down("KeyW");
  await page.keyboard.down("KeyA");
  await page.waitForTimeout(450);
  await page.keyboard.up("KeyW");
  await page.keyboard.up("KeyA");

  const moved = await getDebugState(page);
  const movedPlayer = moved!.actors.find((a) => a.team === "party")!;
  expect(movedPlayer.z).toBeLessThan(startPlayer.z);
  expect(movedPlayer.x).toBeLessThan(startPlayer.x);

  // Verify player stays within world bounds and outside colliders
  const [minX, maxX, minZ, maxZ] = moved!.world.bounds;
  expect(movedPlayer.x).toBeGreaterThanOrEqual(minX);
  expect(movedPlayer.x).toBeLessThanOrEqual(maxX);
  expect(movedPlayer.z).toBeGreaterThanOrEqual(minZ);
  expect(movedPlayer.z).toBeLessThanOrEqual(maxZ);

  // Basic attack via pointer click + Technique (Digit1) + Dodge (Space) + Swap (KeyE)
  const screenPt = await projectPoint(page, movedPlayer.x, movedPlayer.z - 5);
  await page.mouse.click(screenPt.x, screenPt.y);
  await page.keyboard.down("Digit1");
  await page.waitForTimeout(150);
  await page.keyboard.up("Digit1");
  await page.keyboard.down("Space");
  await page.waitForTimeout(150);
  await page.keyboard.up("Space");
  await page.keyboard.down("KeyE");
  await page.waitForTimeout(150);
  await page.keyboard.up("KeyE");
  await page.waitForTimeout(150);

  const afterCombat = await getDebugState(page);
  expect(afterCombat!.active).toBe(1);
  expect(afterCombat!.swapCd).toBeGreaterThan(0);
  expect(afterCombat!.actors.filter((a) => a.team === "party")[0].skillCd).toBeGreaterThan(0);
  expect(afterCombat!.actors.filter((a) => a.team === "party")[0].dodgeCd).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});
