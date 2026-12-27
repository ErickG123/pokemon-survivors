import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const contexts = await Promise.all([
  browser.newContext({ viewport: { width: 1280, height: 720 } }),
  browser.newContext({ viewport: { width: 1280, height: 720 } }),
]);
const pages = await Promise.all(contexts.map((c) => c.newPage()));
const [p, q] = pages;
const errors = [];
pages.forEach((page) => page.on("pageerror", (e) => errors.push(e.message)));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const waypoint = (goal) =>
  p.evaluate((g) => window.__expeditionsDebug.waypoint(g), goal);
const keys = ["KeyW", "KeyA", "KeyS", "KeyD"];
let held = new Set(),
  mouse = false;
async function move(next) {
  for (const k of keys) {
    if (next.has(k) && !held.has(k)) await p.keyboard.down(k);
    if (!next.has(k) && held.has(k)) await p.keyboard.up(k);
  }
  held = next;
}
try {
  for (const [i, page] of pages.entries()) {
    await page.goto("http://127.0.0.1:5173");
    await page.getByRole("button", { name: "Cooperação" }).click();
    await page
      .getByLabel("Nome", { exact: true })
      .fill("coopqa_" + i + "_" + Date.now().toString(36));
    await page
      .getByLabel("Senha", { exact: true })
      .fill("coop-qa-password-123");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await page.getByRole("button", { name: "Criar sala" }).waitFor();
  }
  await p.getByRole("button", { name: "Criar sala" }).click();
  await p.getByText(/Sala [A-F0-9]{10}/).waitFor();
  const code = (await p.getByText(/Sala [A-F0-9]{10}/).innerText()).split(
    " ",
  )[1];
  await q.getByLabel("Código").fill(code);
  await q.getByRole("button", { name: "Entrar por código" }).click();
  for (const page of pages) {
    await page.getByText(/Sala [A-F0-9]{10}/).waitFor();
    await page.getByRole("button", { name: "Confirmar prontidão" }).click();
  }
  await p.getByRole("button", { name: "Iniciar sessão" }).click();
  for (const page of pages)
    await page.getByText("Pesquisa na floresta").waitFor();
  await q.keyboard.down("KeyS");
  await q.waitForTimeout(1100);
  await q.keyboard.up("KeyS");
  await q.reload();
  await q.getByRole("button", { name: "Cooperação" }).click();
  await q.getByText("Pesquisa na floresta").waitFor();
  const deadline = Date.now() + 180000;
  let lastInteract = 0,
    result;
  while (Date.now() < deadline) {
    const r = await p.evaluate(() => window.__expeditionsDebug?.state());
    if (r?.result) {
      result = r.result;
      break;
    }
    if (
      await p.getByRole("heading", { name: "Extração concluída" }).isVisible()
    ) {
      result = { outcome: "success" };
      break;
    }
    if (!r) continue;
    const player = r.actors.filter((a) => a.team === "party")[r.active];
    if (!player) continue;
    const goal = r.progress ? r.world.exit : r.world.objective,
      wp = await waypoint(goal);
    const next = new Set();
    if (dist(player, goal) > 2) {
      if (wp.x - player.x > 0.35) next.add("KeyD");
      if (wp.x - player.x < -0.35) next.add("KeyA");
      if (wp.z - player.z > 0.35) next.add("KeyS");
      if (wp.z - player.z < -0.35) next.add("KeyW");
    }
    // Passo proporcional à distância: com poucos quadros por segundo, segurar a tecla passaria do alvo.
    await move(next);
    await p.waitForTimeout(Math.min(450, Math.max(60, (dist(player, wp) / 5) * 700)));
    await move(new Set());
    if (dist(player, goal) < 3 && Date.now() - lastInteract > 1000) {
      await p.keyboard.press("KeyF");
      lastInteract = Date.now();
    }
    const target = r.actors
      .filter((a) => a.team === "wild" && a.hp > 0 && dist(a, player) < 8)
      .sort((a, b) => dist(a, player) - dist(b, player))[0];
    if (target) {
      const pos = await p.evaluate(
        (a) => window.__expeditionsDebug.project(a.x, a.z),
        target,
      );
      if (pos.x > 0 && pos.x < 1280 && pos.y > 0 && pos.y < 720) {
        await p.mouse.move(pos.x, pos.y);
        if (!mouse) {
          await p.mouse.down();
          mouse = true;
        }
      }
      await p.keyboard.down("Digit1");
    } else {
      if (mouse) {
        await p.mouse.up();
        mouse = false;
      }
      await p.keyboard.up("Digit1");
    }
    await p.waitForTimeout(200);
  }
  await move(new Set());
  await p.mouse.up();
  await p.keyboard.up("Digit1");
  if (result?.outcome !== "success" || errors.length)
    throw Error("Coop não concluído: " + JSON.stringify({ result, errors }));
  await q.getByRole("heading", { name: "Extração concluída" }).waitFor();
  await writeFile(
    "docs/qa/coop-playthrough.json",
    JSON.stringify(
      {
        date: new Date().toISOString(),
        clients: 2,
        reconnected: true,
        result,
        errors,
      },
      null,
      2,
    ),
  );
  console.log("Extração cooperativa concluída", result);
} finally {
  await browser.close();
}
