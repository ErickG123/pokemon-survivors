import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { PNG } from "pngjs";
const m = JSON.parse(
  await readFile("packages/game-content/data/sprites.json", "utf8"),
);
let count = 0;
for (const [id, s] of Object.entries(m.species))
  for (const [name, a] of Object.entries(s.animations)) {
    const b = await readFile("apps/web/public/sprites/" + a.file);
    if (createHash("sha256").update(b).digest("hex") !== a.sha256)
      throw Error("Hash " + id + " " + name);
    const png = PNG.sync.read(b);
    if (
      png.width !== a.width * a.frames ||
      png.height !== a.height * 8 ||
      a.anchors.length !== 8
    )
      throw Error("Dimensões " + id + " " + name);
    for (const row of a.anchors)
      if (
        row.length !== a.frames ||
        row.some((p) => p.x < 0 || p.x > a.width || p.y < 0 || p.y > a.height)
      )
        throw Error("Âncora " + id + " " + name);
    count++;
  }
console.log(count + " animações verificadas, com hashes, dimensões e âncoras.");
