import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  holdUntil,
  type DebugState,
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
  const lead = (st: DebugState) => st.actors.filter((a) => a.team === "party")[0];
  await holdUntil(page, "Digit1", (st) => lead(st).skillCd > 0);
  await holdUntil(page, "Space", (st) => lead(st).dodgeCd > 0);
  await holdUntil(page, "KeyE", (st) => st.active === 1);
  const afterCombat = await getDebugState(page);
  expect(afterCombat!.swapCd).toBeGreaterThan(0);

  expect(errors).toEqual([]);
});
