import { copyFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { executable, run } from "./bootstrap.mjs";

// pnpm world:generate -- --all                 → regenera e publica os sete mundos
// pnpm world:generate -- --biome coast --seed 23456
const args = process.argv.slice(2).filter((a) => a !== "--");
const opt = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const worlds = JSON.parse(
  await readFile(new URL("./worlds.json", import.meta.url), "utf8"),
);
const seed = Number(opt("--seed", "12345"));
if (!Number.isSafeInteger(seed) || seed < 0) throw new Error("Seed inválida");
const biome = opt("--biome", "forest");
if (!worlds.some((w) => w.biome === biome)) throw new Error("Bioma inválido");
const jobs = args.includes("--all") ? worlds : args.includes("--interactives") ? [] : [{ biome, seed }];
const bin = await executable();
// BLENDER_EXECUTABLE pode apontar para um Python com o módulo bpy da mesma versão.
const prefix = /python[\d.]*(\.exe)?$/i.test(bin)
  ? ["tools/blender/generate_scene.py"]
  : ["--background", "--factory-startup", "--disable-autoexec", "--python-exit-code", "1", "--python", "tools/blender/generate_scene.py"];

for (const job of jobs) {
  const out = `assets/generated/${job.biome}-${job.seed}`;
  await run(bin, [
    ...prefix,
    "--",
    "--config",
    `tools/blender/scenes/${job.biome}.json`,
    "--output",
    out,
    "--seed",
    String(job.seed),
  ]);
  // GLB, minimapa e manifesto são publicados juntos para nunca divergirem.
  const target = worlds.find((w) => w.biome === job.biome && w.seed === job.seed);
  if (!target) {
    console.log(`Seed experimental: ${out} não foi publicada no jogo.`);
    continue;
  }
  await copyFile(`${out}/forest.glb`, `apps/web/public/world/${target.public}.glb`);
  await copyFile(`${out}/map.jpg`, `apps/web/public/world/${target.public}-map.jpg`);
  await copyFile(`${out}/manifest.json`, `apps/web/src/${target.manifest}.json`);
}
if (args.includes("--all") || args.includes("--interactives")) {
  const out = "assets/generated/interactives";
  await run(bin, [...prefix.slice(0, -1), "tools/blender/interactives.py", "--", out]);
  await copyFile(`${out}/interactives.glb`, "apps/web/public/world/interactives.glb");
}
