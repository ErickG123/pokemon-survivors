import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const label = process.argv[2] || "current";
if (!/^[a-z-]+$/.test(label)) throw Error("Identificador inválido");
const dir = "docs/qa/evidence/grounding-" + label;
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});
const observations = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
async function record(name) {
  await page.waitForTimeout(700);
  const state = await page.evaluate(() => ({
    dpr: window.devicePixelRatio,
    run: window.__expeditionsDebug?.state(),
    contacts: window.__expeditionsDebug?.grounding(),
  }));
  const r = state.run;
  for (const c of state.contacts || [])
    if (c.worldError > 1e-5 || c.pixelError > 0.01)
      throw Error("Erro de contato " + JSON.stringify(c));
  observations.push({
    name,
    dpr: state.dpr,
    tick: r?.tick,
    seed: r?.world.seed,
    contacts: state.contacts,
    party: r?.actors
      .filter((a) => a.team === "party")
      .map((a) => ({
        id: a.id,
        species: a.species,
        x: a.x,
        z: a.z,
        state: a.state,
        facing: a.facing,
      })),
    events: r?.events.slice(-3),
  });
  await page.screenshot({ path: dir + "/" + name + ".png" });
}
try {
  await page.goto("http://127.0.0.1:5173");
  await page.getByRole("button", { name: "Iniciar expedição" }).waitFor();
  await record("title");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: "Fuecoco" }).click();
  await page.getByRole("button", { name: "Quaxly" }).click();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await page.getByText("Pesquisa na floresta").waitFor();
  await record("idle");
  await page.keyboard.down("KeyW");
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(650);
  await record("diagonal");
  await page.keyboard.up("KeyW");
  await page.keyboard.up("KeyD");
  await page.keyboard.press("KeyE");
  await page.keyboard.press("Digit1");
  await page.waitForTimeout(100);
  await record("swap-attack");
  await page.keyboard.press("Escape");
  await record("pause");
  await writeFile(
    dir + "/observations.json",
    JSON.stringify(
      {
        label,
        browser: browser.version(),
        viewport: "1280x720",
        renderer: "SwiftShader",
        errors,
        observations,
      },
      null,
      2,
    ),
  );
  if (errors.length) throw Error(errors.join(";"));
} finally {
  await browser.close();
}
