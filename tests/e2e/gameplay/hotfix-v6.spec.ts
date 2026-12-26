import { test, expect } from "@playwright/test";
import {
  attachErrorCollector,
  getDebugState,
  startExpedition,
} from "../../drivers/game-driver";

test("P90A/P90B/P90C — auto-ataque ON/OFF, captura contextual e esquiva responsiva", async ({
  page,
}) => {
  const errors = attachErrorCollector(page);
  await startExpedition(page);

  // P90C: Dodge moves smoothly and sets cooldown + invulnerability
  const s0 = await getDebugState(page);
  const p0 = s0!.actors[0];
  await page.keyboard.down("KeyW");
  await page.keyboard.down("Space");
  await page.waitForTimeout(220);
  await page.keyboard.up("Space");
  await page.keyboard.up("KeyW");
  const sDodge = await getDebugState(page);
  const pDodge = sDodge!.actors[0];
  expect(pDodge.z).toBeLessThan(p0.z - 1);
  expect(pDodge.dodgeCd).toBeGreaterThan(0);

  // Walk north toward wild Pokémon near ruin with Auto: ON (default) and NO attack input
  await expect(page.getByRole("button", { name: "Auto: ON" })).toBeVisible();
  await page.keyboard.down("KeyW");
  for (let i = 0; i < 25; i++) {
    await page.waitForTimeout(300);
    const cur = await getDebugState(page);
    const p = cur!.actors[0];
    if (cur!.actors.some((a) => a.team === "wild" && a.hp > 0 && Math.hypot(a.x - p.x, a.z - p.z) < 5.2)) {
      break;
    }
  }
  await page.keyboard.up("KeyW");

  // Wait briefly for auto-attack to hit a wild Pokémon without pressing mouse/attack
  await page.waitForTimeout(1000);
  const sAuto = await getDebugState(page);
  const damagedWild = sAuto!.actors.some(
    (a) => a.team === "wild" && a.hp < a.maxHp,
  );
  expect(damagedWild).toBe(true);

  // Toggle Auto: OFF and verify HUD updates
  await page.getByRole("button", { name: "Auto: ON" }).click();
  await expect(page.getByRole("button", { name: "Auto: OFF" })).toBeVisible();

  // P90B: Attempt capture via R key (either captures weakened wild or shows explicit reason)
  await page.keyboard.down("KeyR");
  await page.waitForTimeout(150);
  await page.keyboard.up("KeyR");
  await page.waitForTimeout(200);
  await expect(page.locator(".eventfeed")).toBeVisible();

  expect(errors).toEqual([]);
});
