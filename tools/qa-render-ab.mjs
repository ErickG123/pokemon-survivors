// Medição comparável: mesma máquina, viewport, regiões e janela. Rode contra duas versões servidas em portas diferentes.
// Uso: node tools/qa-render-ab.mjs <url> [saída.json]
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const url = process.argv[2] || "http://127.0.0.1:5173";
const save = { version: 1, credits: 0, research: 0, collection: [906, 909, 912], team: [906, 909, 912], history: [], trained: [], tutorial: true, campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "memorial_cleared"], completedMissions: [], discoveries: [], lessonsCompleted: [], inventory: {}, achievements: [], rosterMeta: {}, settings: { volume: 0, quality: "medium" } };
const regions = [["forest", /Floresta de Âmbar/], ["coast", /Porto das Marés/], ["base", /Base Âmbar \(Segura\)/], ["caldera", /Vila da Caldeira/], ["observatory", /Observatório Esquecido/], ...(process.argv[4] === "v8" ? [["memorial", /Memorial das Lanternas/], ["veil", /Torre do Véu/], ["echo", /Gruta dos Ecos/]] : [])];
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--js-flags=--expose-gc"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
// Conta draw calls na própria API WebGL: não depende da engine nem da versão do jogo.
await page.addInitScript(() => {
  window.__draws = 0;
  for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
    const original = window.WebGL2RenderingContext.prototype[fn];
    window.WebGL2RenderingContext.prototype[fn] = function (...a) { window.__draws++; return original.apply(this, a); };
  }
});
await page.goto(url);
await page.locator('canvas[data-world-ready="forest"]').waitFor();
await page.getByRole("button", { name: "Configurações" }).click();
await page.locator('input[type="file"]').setInputFiles({ name: "qa.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
await page.getByRole("button", { name: /Voltar à base/ }).click();
const heap = () => page.evaluate(() => { window.gc?.(); return Math.round(performance.memory.usedJSHeapSize / 1e5) / 10; });
const enter = async (name) => {
  await page.getByRole("button", { name }).first().click();
  await page.getByRole("button", { name: /Partir para|Ir à praça|Entrar no|Subir a|Descer à/ }).click();
  await page.getByLabel("Barra de ações").waitFor();
};
const leave = async () => { await page.keyboard.press("Escape"); await page.getByRole("button", { name: /Abandonar/ }).click(); await page.getByRole("button", { name: /Voltar à base/ }).click(); };
const out = {};
for (const [id, name] of regions) {
  await enter(name);
  await page.waitForTimeout(1500);
  out[id] = await page.evaluate(() => new Promise((done) => {
    const f = []; let last = performance.now(); const start = last, d0 = window.__draws;
    const tick = (n) => { f.push(n - last); last = n; if (n - start < 6000) return requestAnimationFrame(tick); f.sort((a, b) => a - b); const q = (v) => +f[Math.floor(f.length * v)].toFixed(1); done({ frames: f.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), drawCallsPerFrame: +((window.__draws - d0) / f.length).toFixed(1) }); };
    requestAnimationFrame(tick);
  }));
  await leave();
}
const before = await heap();
for (let i = 0; i < 8; i++) { await enter(regions[i % 5][1]); await page.waitForTimeout(500); await leave(); }
out.leak = { heapMBBefore: before, heapMBAfter8Transitions: await heap(), scene: await page.evaluate(() => window.__expeditionsDebug.stats?.() || null) };
await browser.close();
const text = JSON.stringify({ url, viewport: "1280x720", renderer: "SwiftShader (software, sem GPU física)", ...out }, null, 1);
if (process.argv[3]) await writeFile(process.argv[3], text);
console.log(text);
