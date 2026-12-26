import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function path(w, start, end) {
  const size = 1,
    cell = (p) => [Math.round(p.x / size), Math.round(p.z / size)],
    key = (x, z) => x + "," + z;
  const [sx, sz] = cell(start),
    [ex, ez] = cell(end),
    q = [[sx, sz]],
    prev = new Map([[key(sx, sz), ""]]);
  const ok = (x, z) => {
    const [a, b, c, d] = w.bounds;
    return (
      x > a + 0.5 &&
      x < b - 0.5 &&
      z > c + 0.5 &&
      z < d - 0.5 &&
      !w.colliders.some((o) => dist(o, { x, z }) < o.r + 0.5)
    );
  };
  let found;
  for (let i = 0; i < q.length && i < 15000; i++) {
    const [x, z] = q[i];
    if (Math.hypot(x - ex, z - ez) < 2) {
      found = key(x, z);
      break;
    }
    for (const [dx, dz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const nx = x + dx,
        nz = z + dz,
        k = key(nx, nz);
      if (!prev.has(k) && ok(nx, nz)) {
        prev.set(k, key(x, z));
        q.push([nx, nz]);
      }
    }
  }
  if (!found) return end;
  let k = found,
    route = [];
  while (k) {
    const [x, z] = k.split(",").map(Number);
    route.unshift({ x, z });
    k = prev.get(k) || "";
  }
  return route[Math.min(4, route.length - 1)] || end;
}
const keys = ["KeyW", "KeyA", "KeyS", "KeyD"];
let held = new Set(),
  mouse = false;
async function moveKeys(next) {
  for (const k of keys) {
    if (next.has(k) && !held.has(k)) await page.keyboard.down(k);
    if (!next.has(k) && held.has(k)) await page.keyboard.up(k);
  }
  held = next;
}
try {
  await page.goto("http://127.0.0.1:5173");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await page.getByRole("button", { name: "Quaxly" }).click();
  await page.getByRole("button", { name: "Entrar na floresta" }).click();
  await page.getByText("Pesquisa na floresta").waitFor();
  const deadline = Date.now() + 150000;
  let lastInteract = 0;
  while (Date.now() < deadline) {
    const r = await page.evaluate(() => window.__expeditionsDebug?.state());
    if (!r) break;
    if (r.result) {
      console.log("Resultado", r.result, "erros", errors);
      break;
    }
    if (r.choices) {
      await moveKeys(new Set());
      if (mouse) {
        await page.mouse.up();
        mouse = false;
      }
      await page
        .getByRole("heading", { name: "Escolha uma melhoria" })
        .waitFor();
      await page.locator(".dialog .stack button").first().click();
      continue;
    }
    const player = r.actors.filter((a) => a.team === "party")[r.active];
    if (!player) break;
    const goal = r.progress ? r.world.exit : r.world.objective;
    const waypoint = path(r.world, player, goal),
      dx = waypoint.x - player.x,
      dz = waypoint.z - player.z;
    const next = new Set();
    if (dist(player, goal) > 2.2) {
      if (dx > 0.35) next.add("KeyD");
      if (dx < -0.35) next.add("KeyA");
      if (dz > 0.35) next.add("KeyS");
      if (dz < -0.35) next.add("KeyW");
    }
    await moveKeys(next);
    if (dist(player, goal) < 3 && Date.now() - lastInteract > 1200) {
      await page.keyboard.press("KeyF");
      lastInteract = Date.now();
    }
    const target = r.actors
      .filter((a) => a.team === "wild" && a.hp > 0 && dist(a, player) < 8)
      .sort((a, b) => dist(a, player) - dist(b, player))[0];
    if (target) {
      const pos = await page.evaluate(
        (p) => window.__expeditionsDebug.project(p.x, p.z),
        target,
      );
      if (pos.x > 0 && pos.x < 1280 && pos.y > 0 && pos.y < 720) {
        await page.mouse.move(pos.x, pos.y);
        if (!mouse) {
          await page.mouse.down();
          mouse = true;
        }
      }
      await page.keyboard.down("Digit1");
      if (
        target.hp < target.maxHp * 0.6 &&
        !target.boss &&
        dist(target, player) < 4
      )
        await page.keyboard.press("KeyR");
    } else {
      if (mouse) {
        await page.mouse.up();
        mouse = false;
      }
      await page.keyboard.up("Digit1");
    }
    await page.waitForTimeout(220);
  }
  await moveKeys(new Set());
  await page.mouse.up();
  await page.keyboard.up("Digit1");
  await page.screenshot({ path: "docs/qa/playthrough.png" });
  const result = await page.evaluate(
    () => window.__expeditionsDebug?.state()?.result,
  );
  if (!result || result.outcome !== "success")
    throw Error(
      "Expedição não concluída com sucesso: " + JSON.stringify(result),
    );
  await writeFile(
    "docs/qa/local-playthrough.json",
    JSON.stringify({ date: new Date().toISOString(), result, errors }, null, 2),
  );
} finally {
  await browser.close();
}
