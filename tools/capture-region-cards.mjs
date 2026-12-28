// Gera as vistas dos cartões de região a partir do próprio jogo (requer pnpm dev).
// Uso: node tools/capture-region-cards.mjs
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const shots = [
  ["forest", /Floresta de Âmbar/, 3.2, -13.5, 0.92],
  ["forest-12346", /Trilha Norte/, 0.5, -9.5, 0.66],
  ["forest-12347", /Trilha Sul/, 6.5, -14.5, 0.86],
  ["coast", /Porto das Marés/, 7, -14.5, 0.72],
  ["base-ambar", /Base Âmbar \(Segura\)/, -3, -2.5, 0.66],
  ["caldera", /Vila da Caldeira/, 1.5, -10.5, 0.72],
  ["observatory", /Observatório Esquecido/, 0, -16.5, 0.72],
  ["memorial", /Memorial das Lanternas/, -3, -20.5, 0.6],
  ["veil", /Torre do Véu/, -3, -21, 0.66],
  ["echo", /Gruta dos Ecos/, -3, 1, 0.56],
  ["tide", /Cripta das Marés/, -3, -24, 0.62],
  ["ember", /Caverna da Brasa/, -3, 7, 0.6],
  ["wind", /Santuário dos Ventos/, -3, 1, 0.56],
  ["horizon", /Câmara do Horizonte/, -3, -23, 0.62],
].filter(([file]) => !process.argv[2] || process.argv[2].split(",").includes(file));
const save = {
  version: 1, credits: 0, research: 0, collection: [906], team: [906], history: [], trained: [], tutorial: true,
  campaignFlags: ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared", "ember_cleared", "wind_cleared", "tide_cleared"], completedMissions: [], discoveries: [], lessonsCompleted: [],
  inventory: {}, achievements: [], rosterMeta: {}, settings: { volume: 0 },
};
await mkdir("apps/web/public/regions", { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(process.env.QA_URL || "http://127.0.0.1:5173");
await page.locator('canvas[data-world-ready="forest"]').waitFor();
await page.getByRole("button", { name: "Configurações" }).click();
await page.locator('input[type="file"]').setInputFiles({ name: "qa.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
await page.getByRole("button", { name: /Voltar à base/ }).click();
for (const [file, name, x, z, zoom] of shots) {
  await page.getByRole("button", { name }).first().click();
  await page.getByRole("button", { name: /Entrar n|Partir|Ir à|Subir|Descer/ }).click();
  await page.getByLabel("Barra de ações").waitFor({ state: "attached" });
  await page.evaluate((at) => window.__expeditionsDebug.inspect(at), { x, z, zoom });
  const hide = await page.addStyleTag({ content: ".hudRoot,.hitLayer{visibility:hidden}" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `apps/web/public/regions/${file}.jpg`, type: "jpeg", quality: 84 });
  await hide.evaluate((el) => el.remove());
  await page.evaluate(() => window.__expeditionsDebug.inspect());
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Abandonar/ }).click();
  await page.getByRole("button", { name: /Voltar à base/ }).click();
}
await browser.close();
