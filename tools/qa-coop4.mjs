import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const contexts = await Promise.all(
  Array.from({ length: 4 }, () =>
    browser.newContext({ viewport: { width: 800, height: 600 } }),
  ),
);
const pages = await Promise.all(contexts.map((c) => c.newPage()));
const [p1, p2, p3, p4] = pages;
const errors = [];
pages.forEach((page, idx) =>
  page.on("pageerror", (e) => errors.push(`client-${idx + 1}: ${e.message}`)),
);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function waypoint(w, start, end) {
  const key = (x, z) => x + "," + z,
    s = [Math.round(start.x), Math.round(start.z)],
    queue = [s],
    prev = new Map([[key(...s), ""]]);
  const ok = (x, z) =>
    x > w.bounds[0] + 0.5 &&
    x < w.bounds[1] - 0.5 &&
    z > w.bounds[2] + 0.5 &&
    z < w.bounds[3] - 0.5 &&
    !w.colliders.some((o) => dist(o, { x, z }) < o.r + 0.5);
  let found;
  for (let i = 0; i < queue.length && i < 15000; i++) {
    const [x, z] = queue[i];
    if (dist({ x, z }, end) < 2) {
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
        queue.push([nx, nz]);
      }
    }
  }
  if (!found) return end;
  const route = [];
  let k = found;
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
async function move(next) {
  for (const k of keys) {
    if (next.has(k) && !held.has(k)) await p1.keyboard.down(k);
    if (!next.has(k) && held.has(k)) await p1.keyboard.up(k);
  }
  held = next;
}
const startedAt = Date.now();
try {
  for (const [i, page] of pages.entries()) {
    await page.goto(process.env.QA_URL || "http://127.0.0.1:5173");
    await page.getByRole("button", { name: "Cooperação" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("qa_coop4_" + i);
    await page
      .getByLabel("Senha", { exact: true })
      .fill("coop4-qa-password-123");
    await page.getByRole("button", { name: "Entrar" }).click();
    try {
      await page.getByRole("button", { name: "Criar sala" }).waitFor({ timeout: 3000 });
    } catch {
      await page.getByRole("button", { name: "Criar conta" }).click();
      await page.getByRole("button", { name: "Criar sala" }).waitFor({ timeout: 10000 });
    }
    console.log("Coop4: client", i + 1, "authenticated");
  }
  await p1.getByRole("button", { name: "Criar sala" }).click();
  await p1.getByText(/Sala [A-F0-9]{10}/).waitFor();
  const code = (await p1.getByText(/Sala [A-F0-9]{10}/).innerText()).split(
    " ",
  )[1];
  for (const joiner of [p2, p3, p4]) {
    await joiner.getByLabel("Código").fill(code);
    await joiner.getByRole("button", { name: "Entrar por código" }).click();
  }
  for (const page of pages) {
    await page.getByText(/Sala [A-F0-9]{10}/).waitFor();
    await page.getByRole("button", { name: "Confirmar prontidão" }).click();
  }
  await p1.getByRole("button", { name: "Iniciar sessão" }).click();
  console.log("Coop4: session started");
  for (const page of pages)
    await page.getByText("Pesquisa na floresta").waitFor();
  console.log("Coop4: all 4 clients in game");

  // Reconnect client 2 mid-run
  await p2.keyboard.down("KeyS");
  await p2.waitForTimeout(800);
  await p2.keyboard.up("KeyS");
  await p2.reload();
  await p2.getByRole("button", { name: "Cooperação" }).click();
  await p2.getByText("Pesquisa na floresta").waitFor();

  // Move clients 3 and 4 toward the extraction zone (-3, 30); client 2 already moved south before reload
  await p3.keyboard.down("KeyS");
  await p4.keyboard.down("KeyS");
  await p3.waitForTimeout(750);
  await p3.keyboard.up("KeyS");
  await p4.keyboard.up("KeyS");

  const deadline = Date.now() + 120000;
  let lastInteract = 0,
    lastLog = 0,
    result;
  while (Date.now() < deadline) {
    const r = await p1.evaluate(() => window.__expeditionsDebug?.state());
    if (r?.result) {
      result = r.result;
      break;
    }
    if (
      await p1.getByRole("heading", { name: "Extração concluída" }).isVisible()
    ) {
      result = { outcome: "success" };
      break;
    }
    if (!r) continue;
    const player = r.actors.filter((a) => a.team === "party")[r.active];
    if (!player) continue;
    if (Date.now() - lastLog > 10000) {
      console.log(`Coop4 tick=${r.tick} phase=${r.phase} progress=${r.progress} pos=(${player.x.toFixed(1)},${player.z.toFixed(1)}) hp=${player.hp.toFixed(0)}`);
      lastLog = Date.now();
    }
    const goal = r.progress
      ? (Math.abs(player.x + 3) > 1.5 && player.z < 20 ? { x: -3, z: player.z } : r.world.exit)
      : r.world.objective,
      wp = waypoint(r.world, player, goal);
    const next = new Set();
    if (dist(player, goal) > 0.9) {
      if (wp.x - player.x > 0.35) next.add("KeyD");
      if (wp.x - player.x < -0.35) next.add("KeyA");
      if (wp.z - player.z > 0.35) next.add("KeyS");
      if (wp.z - player.z < -0.35) next.add("KeyW");
    }
    await move(next);
    if (player.hp < 80) await p1.keyboard.press("Space");
    if (r.phase === "extracting") await p2.keyboard.press("Digit1");
    if (dist(player, goal) < 3 && Date.now() - lastInteract > 1000) {
      await p1.keyboard.press("KeyF");
      lastInteract = Date.now();
    }
    const target = r.actors
      .filter((a) => a.team === "wild" && a.hp > 0 && dist(a, player) < 8)
      .sort((a, b) => dist(a, player) - dist(b, player))[0];
    if (target) {
      const pos = await p1.evaluate(
        (a) => window.__expeditionsDebug.project(a.x, a.z),
        target,
      );
      if (pos.x > 0 && pos.x < 800 && pos.y > 0 && pos.y < 600) {
        await p1.mouse.move(pos.x, pos.y);
        if (!mouse) {
          await p1.mouse.down();
          mouse = true;
        }
      }
      await p1.keyboard.down("Digit1");
    } else {
      if (mouse) {
        await p1.mouse.up();
        mouse = false;
      }
      await p1.keyboard.up("Digit1");
    }
    await p1.waitForTimeout(200);
  }
  await move(new Set());
  await p1.mouse.up();
  await p1.keyboard.up("Digit1");
  if (result?.outcome !== "success" || errors.length)
    throw Error("Coop 4 não concluído: " + JSON.stringify({ result, errors }));
  for (const page of [p2, p3, p4]) {
    await page.getByRole("heading", { name: "Extração concluída" }).waitFor();
  }
  await writeFile(
    "docs/qa/coop4-playthrough.json",
    JSON.stringify(
      {
        date: new Date().toISOString(),
        clients: 4,
        reconnectedClient: 2,
        durationMs: Date.now() - startedAt,
        result,
        errors,
      },
      null,
      2,
    ),
  );
  console.log("Extração cooperativa 4 jogadores concluída", result);
} finally {
  await browser.close();
}
