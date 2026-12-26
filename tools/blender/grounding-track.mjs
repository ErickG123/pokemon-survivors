import { executable, run } from "./bootstrap.mjs";
import { copyFile } from "node:fs/promises";
await run(await executable(), [
  "--background",
  "--factory-startup",
  "--disable-autoexec",
  "--python-exit-code",
  "1",
  "--python",
  "tools/blender/generate_grounding_track.py",
]);
await copyFile(
  "assets/generated/grounding-track/track.glb",
  "apps/web/public/world/grounding-track.glb",
);
