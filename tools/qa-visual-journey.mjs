// Percurso visual comparável (before/after). Só usa teclado, mouse e DOM; o estado é apenas lido.
// Uso: node tools/qa-visual-journey.mjs <rótulo> [regiões separadas por vírgula] [largura] [altura]
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const label = process.argv[2] || "after";
const [W, H] = [Number(process.argv[4] || 1280), Number(process.argv[5] || 720)];
const regions = {
  forest: /Floresta de Âmbar/,
  north: /Trilha Norte/,
  south: /Trilha Sul/,
  coast: /Porto das Marés/,
  base: /Base Âmbar \(Segura\)/,
  caldera: /Vila da Caldeira/,
  observatory: /Observatório Esquecido/,
};
const wanted = (process.argv[3] || Object.keys(regions).join(",")).split(",");
const out = `.cache/qa/visual-journey/${label}`;
await mkdir(out, { recursive: true });
// Save de QA importado pela tela de Configurações: libera regiões, equipe de 3 e recursos.
const save = {
  version: 1, credits: 120, research: 60, collection: [906, 909, 912, 900, 902, 930], team: [906, 909, 912],
  history: [], trained: [], tutorial: true,
  campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared"],
  completedMissions: [], discoveries: ["base-ambar", "forest-01"], lessonsCompleted: [],
  inventory: { capture_orb_plus: 1 }, achievements: [], rosterMeta: {},
  settings: { bindings: {}, volume: 0, reducedMotion: false, autoAttack: true, uiScale: 1, quality: "medium" },
};
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
const state = () => page.evaluate(() => window.__expeditionsDebug.state());
const held = new Set();
async function hold(next) {
  for (const k of [...held]) if (!next.includes(k)) { await page.keyboard.up(k); held.delete(k); }
  for (const k of next) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
}
const tap = async (k) => { await page.keyboard.down(k); await page.waitForTimeout(90); await page.keyboard.up(k); };
async function choices() {
  const h = page.getByRole("heading", { name: "Escolha uma melhoria" });
  if (await h.isVisible().catch(() => false)) {
    await hold([]);
    await shot(`${current}-upgrade`);
    await page.locator(".dialog .stack button").first().click();
  }
}
let current = "";
async function walk(target, { stop = 1.4, max = 45000, watch } = {}) {
  const t0 = Date.now(); let last, still = 0, side = 0;
  while (Date.now() - t0 < max) {
    await choices();
    const s = await state();
    if (!s || s.result) break;
    const p = s.actors.filter((a) => a.team === "party")[s.active];
    if (watch && (await watch(s, p))) break;
    if (Math.hypot(target.x - p.x, target.z - p.z) < stop) break;
    const to = await page.evaluate((g) => window.__expeditionsDebug.waypoint?.(g) ?? g, target);
    const dx = to.x - p.x, dz = to.z - p.z;
    if (last && Math.hypot(p.x - last.x, p.z - last.z) < 0.05) still++; else still = 0;
    if (still > 3) side = 8;
    last = p;
    const keys = [];
    const ang = Math.atan2(dz, dx) + (side-- > 0 ? 1.4 : 0);
    if (Math.cos(ang) > 0.38) keys.push("KeyD"); if (Math.cos(ang) < -0.38) keys.push("KeyA");
    if (Math.sin(ang) > 0.38) keys.push("KeyS"); if (Math.sin(ang) < -0.38) keys.push("KeyW");
    await hold(keys);
    await page.waitForTimeout(80);
  }
  await hold([]);
}
const frames = () => page.evaluate(() => new Promise((res) => {
  const f = []; let last = performance.now(); const s = last;
  const t = (n) => { f.push(n - last); last = n; if (n - s < 2500) requestAnimationFrame(t); else { f.sort((a, b) => a - b); const q = (v) => +f[Math.floor(f.length * v)].toFixed(1); res({ frames: f.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), ...(window.__expeditionsDebug.stats?.() || {}) }); } };
  requestAnimationFrame(t);
}));
const report = {};
try {
  await page.goto(process.env.QA_URL || "http://127.0.0.1:5173");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.waitForTimeout(800);
  await shot("00-title");
  await page.getByRole("button", { name: "Configurações" }).click();
  await shot("00-settings");
  await page.locator('input[type="file"]').setInputFiles({ name: "qa.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
  await page.getByRole("button", { name: /Voltar à base/ }).click();
  await shot("00-prep");
  for (const t of ["Base & Serviços", "Bolsa & Conquistas", "Desafios"]) { await page.getByRole("tab", { name: t }).click(); await shot("00-prep-" + t.split(" ")[0]); }
  for (const b of ["Coleção", "Manual"]) { await page.getByRole("button", { name: b, exact: true }).click(); await shot("00-" + b); await page.getByRole("button", { name: /Voltar à base/ }).click(); }
  for (const name of wanted) {
    current = name;
    await page.getByRole("tab", { name: "Expedição" }).click().catch(() => {});
    await page.getByRole("button", { name: regions[name] }).first().click();
    await page.getByRole("button", { name: /Entrar na|Iniciar saída|Partir/ }).click();
    await page.getByLabel("Barra de ações").waitFor();
    await page.waitForTimeout(700);
    await shot(`${name}-1-spawn`);
    report[name] = await frames();
    const s = await state();
    const pts = s.world.paths?.[0]?.points || [s.world.spawn, s.world.objective];
    const seq = pts.filter((p) => p.z < s.world.spawn.z - 1 && p.z > s.world.objective.z + 1).sort((a, b) => b.z - a.z).filter((_, i, all) => i % Math.ceil(all.length / 4) === 0);
    let n = 2, fight = false;
    for (const p of seq) {
      await walk(p, { stop: 1.6, watch: async (st) => { if (!fight && st.actors.some((a) => a.team === "wild" && a.hp < a.maxHp && a.hp > 0)) { fight = true; await shot(`${name}-fight`); } return false; } });
      await shot(`${name}-${n++}-path`);
    }
    await walk(s.world.objective, { stop: 2.2 });
    await shot(`${name}-${n}-objective`);
    if (name === "forest") {
      // técnica, esquiva, captura
      let st = await state();
      const near = () => { const p = st.actors.filter((a) => a.team === "party")[st.active]; return st.actors.filter((a) => a.team === "wild" && a.hp > 0 && !a.boss).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; };
      const w = near();
      if (w) { const pt = await page.evaluate(([x, z]) => window.__expeditionsDebug.project(x, z), [w.x, w.z]); await page.mouse.move(pt.x, pt.y); }
      await page.keyboard.down("Digit1"); await page.waitForTimeout(110); await shot("forest-skill-a"); await page.waitForTimeout(80); await shot("forest-skill-b"); await page.keyboard.up("Digit1");
      await page.keyboard.down("KeyD"); await page.keyboard.down("Space"); await page.waitForTimeout(120); await shot("forest-dodge"); await page.keyboard.up("Space"); await page.keyboard.up("KeyD");
      for (let i = 0; i < 80; i++) {
        await choices(); st = await state(); if (st.result) break;
        const p = st.actors.filter((a) => a.team === "party")[st.active];
        const t = st.actors.filter((a) => a.team === "wild" && a.hp > 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        if (t && !t.boss && t.hp <= t.maxHp * 0.7 && Math.hypot(t.x - p.x, t.z - p.z) < 5.4) {
          await page.keyboard.down("KeyR");
          for (let k = 0; k < 9; k++) { await page.waitForTimeout(60); await shot("forest-capture-" + k); }
          await page.keyboard.up("KeyR"); break;
        }
        await page.waitForTimeout(100);
      }
      await page.waitForTimeout(1600); await choices(); await tap("Tab"); await shot("forest-map"); await tap("Tab");
      await tap("Escape"); await shot("forest-pause"); await tap("Escape");
    }
    st: { const s2 = await state(); if (s2?.result) { await shot(`${name}-result`); await page.getByRole("button", { name: /Voltar à base/ }).click(); break st; }
      await choices(); await tap("Escape"); await page.getByRole("button", { name: /Abandonar/ }).click(); await shot(`${name}-result`); await page.getByRole("button", { name: /Voltar à base/ }).click(); }
  }
} finally {
  await writeFile(`${out}/report.json`, JSON.stringify({ viewport: [W, H], renderer: "SwiftShader (sem GPU física)", report, errors }, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ report, errors }));
