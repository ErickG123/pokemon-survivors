// Comparação justa entre versões já compiladas: rodadas alternadas, mesmo perfil, janela, aquecimento e sorteio do navegador.
// Uso: node tools/qa-perf-compare.mjs saida.json nome=url nome=url [--rounds 3] [--regions forest,caldera]
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const [out, ...rest] = process.argv.slice(2),
  flag = (n, d) => { const i = rest.indexOf("--" + n); return i < 0 ? d : rest[i + 1]; },
  rounds = Number(flag("rounds", 3)),
  sides = rest.filter((x) => /^[\w.-]+=http/.test(x)).map((x) => x.split(/=(.*)/s).slice(0, 2)),
  all = { forest: /Floresta de Âmbar/, coast: /Porto das Marés/, base: /Base Âmbar \(Segura\)/, caldera: /Vila da Caldeira/, observatory: /Observatório Esquecido/, memorial: /Memorial das Lanternas/, veil: /Torre do Véu/, echo: /Gruta dos Ecos/, ember: /Caverna da Brasa/, wind: /Santuário dos Ventos/, tide: /Cripta das Marés/, horizon: /Câmara do Horizonte/ },
  regions = flag("regions", "forest,coast,base,caldera,observatory").split(",");
const save = { version: 1, credits: 0, research: 0, collection: [906, 909, 912], team: [906, 909, 912], history: [], trained: [], tutorial: true, campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared", "wind_cleared"], completedMissions: [], discoveries: [], lessonsCompleted: [], inventory: {}, achievements: [], rosterMeta: {}, settings: { volume: 0, quality: "medium" } };
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const samples = {};
async function once(name, url) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  await page.addInitScript(() => {
    // Mesmo sorteio nas duas versões: a fauna da saída não vira ruído da medição.
    let s = 7;
    Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    window.__gl = { draws: 0, tris: 0 };
    const P = window.WebGL2RenderingContext.prototype;
    for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
      const original = P[fn], inst = fn.endsWith("Instanced");
      P[fn] = function (...a) {
        window.__gl.draws++;
        window.__gl.tris += ((fn.startsWith("drawE") ? a[1] : a[2]) / 3) * (inst ? a[a.length - 1] : 1);
        return original.apply(this, a);
      };
    }
  });
  await page.goto(url);
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "qa.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
  await page.getByRole("button", { name: /Voltar à base/ }).click();
  for (const id of regions) {
    await page.getByRole("button", { name: all[id] }).first().click();
    await page.getByRole("button", { name: /Partir para|Ir à praça|Entrar n|Subir a|Descer à/ }).click();
    await page.getByLabel("Barra de ações").waitFor();
    await page.waitForTimeout(2500);
    const v = await page.evaluate(() => new Promise((done) => {
      const f = [], g0 = { ...window.__gl }, start = performance.now(); let last = start;
      const tick = (n) => {
        f.push(n - last); last = n;
        if (n - start < 6000) return requestAnimationFrame(tick);
        f.sort((a, b) => a - b);
        const q = (x) => f[Math.floor(f.length * x)];
        done({ mean: (n - start) / f.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), draws: (window.__gl.draws - g0.draws) / f.length, tris: (window.__gl.tris - g0.tris) / f.length });
      };
      requestAnimationFrame(tick);
    }));
    ((samples[id] ??= {})[name] ??= []).push(v);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /Abandonar/ }).click();
    await page.getByRole("button", { name: /Voltar à base/ }).click();
  }
  await page.context().close();
}
for (let i = 0; i < rounds; i++) for (const [n, u] of i % 2 ? [...sides].reverse() : sides) await once(n, u);
await browser.close();
const mid = (l) => +[...l].sort((a, b) => a - b)[Math.floor(l.length / 2)].toFixed(1);
const table = Object.fromEntries(Object.entries(samples).map(([id, by]) => [id, Object.fromEntries(Object.entries(by).map(([n, l]) => [n, Object.fromEntries(Object.keys(l[0]).map((k) => [k, mid(l.map((x) => x[k]))]))]))]));
const report = { date: new Date().toISOString(), renderer: "SwiftShader (software, sem GPU física)", viewport: "1280x720", quality: "medium", rounds, note: "mediana entre rodadas; tempos em ms", table };
await writeFile(out, JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify(table, null, 0).replaceAll('},"', '},\n"'));
