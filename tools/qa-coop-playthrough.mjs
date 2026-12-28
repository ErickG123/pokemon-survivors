// Cooperação jogada em navegadores reais, só com teclado, mouse e botões: lobby, Cap. 1, melhoria escolhida, queda e volta, extração e recarga.
// Uso: node tools/qa-coop-playthrough.mjs [2|3|4]   (requer pnpm dev, pnpm api:dev e banco migrado)
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const size = Number(process.argv[2] || 2),
  url = process.env.QA_URL || "http://127.0.0.1:5173",
  view = { width: 960, height: 600 },
  stamp = Date.now().toString(36);
const browser = await chromium.launch({ headless: true, args: ["--use-angle=swiftshader", "--enable-webgl"] });
const contexts = await Promise.all(Array.from({ length: size }, () => browser.newContext({ viewport: view })));
const pages = await Promise.all(contexts.map((c) => c.newPage()));
const [p1] = pages,
  errors = [];
pages.forEach((page, i) => page.on("pageerror", (e) => errors.push(`cliente ${i + 1}: ${e.message}`)));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const finished = (page) => page.getByRole("heading", { name: "Extração concluída" }).isVisible();
const picks = pages.map(() => 0);

/** Um jogador: anda pela rota do núcleo, ataca, escolhe a última melhoria e extrai. Lê o estado, nunca escreve. */
async function play(page, index, deadline, until = () => false) {
  let held = new Set(),
    lastInteract = 0;
  const move = async (next) => {
    for (const k of ["KeyW", "KeyA", "KeyS", "KeyD"]) {
      if (next.has(k) && !held.has(k)) await page.keyboard.down(k);
      if (!next.has(k) && held.has(k)) await page.keyboard.up(k);
    }
    held = next;
  };
  while (Date.now() < deadline && !(await finished(page))) {
    const r = await page.evaluate(() => window.__expeditionsDebug?.state());
    if (!r || r.result) {
      await page.waitForTimeout(200);
      continue;
    }
    if (until(r)) break;
    const me = r.actors.filter((a) => a.team === "party")[r.active];
    if (!me || me.hp <= 0) {
      await page.waitForTimeout(300);
      continue;
    }
    const offer = page.getByRole("group", { name: "Escolha uma melhoria" }).getByRole("button").last();
    if (await offer.isVisible()) {
      await offer.click({ timeout: 1500 }).then(() => picks[index]++).catch(() => undefined);
    }
    const goal = r.progress ? r.world.exit : r.world.objective,
      wp = await page.evaluate((g) => window.__expeditionsDebug.waypoint(g), goal),
      next = new Set();
    if (dist(me, goal) > (r.progress ? 1.8 : 2.2)) {
      if (wp.x - me.x > 0.35) next.add("KeyD");
      if (wp.x - me.x < -0.35) next.add("KeyA");
      if (wp.z - me.z > 0.35) next.add("KeyS");
      if (wp.z - me.z < -0.35) next.add("KeyW");
    }
    await move(next);
    // Com poucos quadros por segundo, segurar a tecla passaria do ponto: o passo acompanha a distância.
    if (dist(me, wp) < 2.5) {
      await page.waitForTimeout(Math.max(60, (dist(me, wp) / 5) * 800));
      await move(new Set());
    }
    if (dist(me, goal) < 2.9 && r.phase === "active" && Date.now() - lastInteract > 900) {
      await page.keyboard.press("KeyF");
      lastInteract = Date.now();
    }
    const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0 && dist(a, me) < 7).sort((a, b) => dist(a, me) - dist(b, me))[0];
    if (foe) {
      const at = await page.evaluate((a) => window.__expeditionsDebug.project(a.x, a.z), foe);
      if (at.x > 0 && at.x < view.width && at.y > 0 && at.y < view.height) await page.mouse.move(at.x, at.y);
      await page.keyboard.press("Digit1");
      if (me.hp < 70) await page.keyboard.press("Space");
    }
    await page.waitForTimeout(80);
  }
  await move(new Set());
}

const startedAt = Date.now();
try {
  for (const [i, page] of pages.entries()) {
    await page.goto(url);
    // Qualidade leve pela própria tela de opções: dá quadros suficientes a máquinas sem GPU.
    await page.getByRole("button", { name: "Configurações" }).click();
    await page.getByRole("button", { name: "Leve" }).click();
    await page.getByRole("button", { name: "← Voltar à base" }).click();
    await page.getByRole("button", { name: "Cooperação" }).click();
    await page.getByLabel("Nome", { exact: true }).fill(`coop_${stamp}_${i}`);
    await page.getByLabel("Senha", { exact: true }).fill("coop-qa-password-123");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await page.getByRole("button", { name: "Criar sala" }).waitFor();
    await page.getByLabel("Sua espécie").selectOption(String([906, 909, 912, 906][i]));
  }
  await p1.getByLabel("Missão de campanha").selectOption("m1-base-sinal");
  await p1.getByRole("button", { name: "Criar sala" }).click();
  const code = (await p1.getByText(/Sala [A-F0-9]{10}/).innerText()).split(" ")[1];
  for (const page of pages.slice(1)) {
    await page.getByLabel("Código").fill(code);
    await page.getByRole("button", { name: "Entrar por código" }).click();
  }
  for (const page of pages) await page.getByRole("button", { name: "Confirmar prontidão" }).click();
  await p1.getByRole("button", { name: "Iniciar sessão" }).click();
  for (const page of pages) await page.getByLabel("Barra de ações").waitFor({ timeout: 60000 });
  const deadline = Date.now() + 300000,
    last = pages[size - 1];
  let reconnected = false;
  await Promise.all([
    ...pages.slice(0, -1).map((page, i) => play(page, i, deadline)),
    (async () => {
      await play(last, size - 1, deadline, (r) => r.tick > 300);
      await last.reload();
      await last.getByRole("button", { name: "Cooperação" }).click();
      await last.getByLabel("Barra de ações").waitFor({ timeout: 60000 });
      reconnected = true;
      await play(last, size - 1, deadline);
    })(),
  ]);
  for (const page of pages) await page.getByRole("heading", { name: "Extração concluída" }).waitFor({ timeout: 10000 });
  const missions = await Promise.all(pages.map((page) => page.getByText("Missão cumprida: Cap. 1").count()));
  await p1.screenshot({ path: `docs/qa/stabilization/evidence/coop-${size}-resultado.png` });
  // O progresso é do servidor: recarrega e confere na conta.
  await p1.reload();
  await p1.getByRole("button", { name: "Cooperação" }).click();
  await p1.getByText(/Campanha 1\/5/).waitFor();
  if (errors.length || missions.some((n) => n !== 1)) throw Error(JSON.stringify({ errors, missions }));
  const report = { date: new Date().toISOString(), clients: size, seconds: Math.round((Date.now() - startedAt) / 1000), reconnected, missionForAll: true, chosenUpgrades: picks, errors };
  await writeFile(`docs/qa/coop${size === 2 ? "" : size}-playthrough.json`, JSON.stringify(report, null, 2));
  console.log("Cooperação concluída", JSON.stringify(report));
} catch (e) {
  for (const [i, page] of pages.entries()) await page.screenshot({ path: `.cache/qa/coop-falha-${i + 1}.png` }).catch(() => undefined);
  throw e;
} finally {
  await browser.close();
}
