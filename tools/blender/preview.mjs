import { executable, run } from "./bootstrap.mjs";
import path from "node:path";
const args = process.argv.slice(2).filter((a) => a !== "--");
const scene = args.includes("--scene")
  ? args[args.indexOf("--scene") + 1]
  : "forest-12345";
if (!/^(forest-1234[5-7]|coast-23456)$/.test(scene))
  throw Error("Cena inválida");
await run(await executable(), [
  "--background",
  "--disable-autoexec",
  path.resolve("assets/generated", scene, "forest.blend"),
  "--python-exit-code",
  "1",
  "--python",
  "tools/blender/preview.py",
  "--",
  path.resolve("docs/qa", scene + "-preview.png"),
]);
