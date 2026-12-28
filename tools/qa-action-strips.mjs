// Tiras de quadros determinísticas: núcleo e renderer reais avançados tick a tick, sem depender do FPS da máquina.
// Evidência de laboratório (complementa, não substitui, o percurso em qa-visual-journey). Requer pnpm dev.
// Uso: node tools/qa-action-strips.mjs [saída]
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const out = process.argv[2] || ".cache/qa/action-strips";
await mkdir(out, { recursive: true });
const root = "/@fs" + (process.platform === "win32" ? "/" : "") + resolve(".").replaceAll("\\", "/");
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto((process.env.QA_URL || "http://127.0.0.1:5173") + "/regions/forest.jpg");
const run = (scene) =>
  page.evaluate(
    async ({ root, scene }) => {
      const { WorldRenderer } = await import(root + "/packages/renderer/src/index.ts");
      const core = await import(root + "/packages/game-core/src/index.ts");
      const world = (await import(root + "/apps/web/src/world.json")).default;
      document.body.innerHTML = '<canvas style="position:fixed;inset:0;width:640px;height:400px"></canvas>';
      const view = new WorldRenderer(document.querySelector("canvas"));
      await view.load("forest", world, [906, 907, 909, 910, 912, 913, 930, 900]);
      view.inspectionCamera(0, 1.9);
      const lead = scene.lead || { grass: 906, fire: 909, water: 912 }[scene.type] || 906;
      const r = core.createRun(world, scene.solo === false ? [906, 909, 912] : [lead], "research");
      r.actors = r.actors.filter((a) => a.team === "party");
      r.spawnCd = 1e9;
      const p = r.actors[0];
      Object.assign(p, { x: -3, z: 17, move: scene.skill });
      const wild = { ...p, id: 50, species: scene.enemy || 930, team: "wild", x: -0.2, z: 16.2, hp: scene.hp ?? 36, maxHp: scene.enemy === 900 ? 180 : 36, boss: scene.enemy === 900, capturable: true, facing: { x: -1, z: 0.3 }, cooldown: 0, attackCd: scene.attackCd ?? 99, windup: 0, mind: { mode: scene.enemy ? "hunt" : "alert", until: 1e9, home: { x: -0.2, z: 16.2 } } };
      if (!scene.noEnemy) r.actors.push(wild);
      const idle = { move: { x: 0, z: 0 }, aim: { x: wild.x, z: wild.z } };
      for (let i = 0; i < 25; i++) { core.step(r, idle); view.update(r, 1 / 60); }
      const frames = [], log = [];
      const start = r.tick;
      if (scene.evolve) { r.level = 2; r.choices = true; r.offers = ["speed"]; }
      for (let t = 0; t <= scene.last; t++) {
        // O desfecho só é sorteado no fim da contenção: a semente reprovada entra um tick antes.
        if (scene.fail && t === 81) for (let i = 1; ; i++) if (((Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296 > 0.95) { r.rng = i; break; }
        core.step(r, { ...idle, ...(t === 0 ? scene.first : {}), move: scene.move || idle.move, ...(scene.evolve && t === 0 ? { upgrade: 0 } : {}) });
        view.update(r, 1 / 60);
        if (scene.at.includes(t)) frames.push(document.querySelector("canvas").toDataURL("image/jpeg", 0.86));
      }
      for (const e of r.events) if (e.tick >= start) log.push([e.tick - start, e.kind, e.amount ?? null]);
      const g = Math.max(0, ...view.grounding().map((v) => v.worldError));
      const end = { balls: r.balls, pending: r.pending, wildHp: wild.hp, wildAt: [wild.x, wild.z], species: r.actors[0].species, groundingError: g };
      view.dispose();
      return { frames, log, end };
    },
    { root, scene },
  );
const scenes = {
  "capture-success": { hp: 8, first: { capture: true }, last: 104, at: [4, 14, 26, 32, 40, 52, 66, 78, 84, 98] },
  "capture-fail": { hp: 24, fail: true, first: { capture: true }, last: 104, at: [4, 14, 26, 32, 40, 52, 66, 78, 84, 98] },
  evolution: { noEnemy: true, evolve: true, last: 104, at: [2, 12, 26, 40, 52, 62, 70, 76, 86, 102] },
  grass: { type: "grass", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  fire: { type: "fire", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  water: { type: "water", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  "garra-verde": { lead: 906, skill: "garra-verde", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  "onda-calor": { lead: 909, skill: "onda-calor", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  "impulso-mare": { lead: 912, skill: "impulso-mare", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  "polen-calmante": { lead: 930, skill: "polen-calmante", first: { skill: true }, last: 26, at: [2, 5, 8, 12, 18] },
  basic: { first: { attack: true }, last: 26, at: [2, 5, 8, 12, 18] },
  dodge: { first: { dodge: true }, move: { x: -1, z: 0 }, last: 30, at: [1, 4, 8, 12, 20] },
  telegraph: { enemy: 900, hp: 180, attackCd: 0, last: 75, at: [6, 20, 34, 42, 50] },
};
const report = {};
for (const [name, scene] of Object.entries(scenes)) {
  if (process.env.QA_ONLY && !process.env.QA_ONLY.split(",").includes(name)) continue;
  const r = await run(scene);
  report[name] = { log: r.log, end: r.end };
  for (const [i, f] of r.frames.entries()) await writeFile(`${out}/${name}-${String(i).padStart(2, "0")}.jpg`, Buffer.from(f.split(",")[1], "base64"));
}
await writeFile(`${out}/report.json`, JSON.stringify({ report, errors }, null, 1));
console.log(JSON.stringify({ report, errors }));
await browser.close();
