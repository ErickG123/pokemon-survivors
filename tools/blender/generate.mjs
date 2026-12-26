import { executable, run } from "./bootstrap.mjs";

const args = process.argv.slice(2).filter((a) => a !== "--");
const opt = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const seed = Number(opt("--seed", "12345"));
if (!Number.isSafeInteger(seed) || seed < 0) throw new Error("Seed inválida");
const category = opt("--category", "scene");
const biome = opt("--biome", "forest");
if (!["forest", "coast", "base", "caldera", "observatory"].includes(biome))
  throw new Error("Bioma inválido");
await run(await executable(), [
  "--background",
  "--factory-startup",
  "--disable-autoexec",
  "--python-exit-code",
  "1",
  "--python",
  "tools/blender/generate_scene.py",
  "--",
  "--config",
  "tools/blender/scenes/" + biome + ".json",
  "--output",
  category === "scene"
    ? "assets/generated/" + biome + "-" + seed
    : "assets/generated/" + category + "-" + seed,
  "--seed",
  String(seed),
  "--category",
  category,
]);
