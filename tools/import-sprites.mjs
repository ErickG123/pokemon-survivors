import { PNG } from "pngjs";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const rev = "7a29398ef80e2ad31dbba8c47f0c26f1af9fd60e";
const root = "https://raw.githubusercontent.com/PMDCollab/SpriteCollab/" + rev;
const ids = [906, 907, 908, 909, 910, 911, 912, 913, 914, 900, 902, 930];
const dir = "apps/web/public/sprites";
await mkdir(dir, { recursive: true });
async function read(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw Error(url + " " + r.status);
  return Buffer.from(await r.arrayBuffer());
}
const names = (await read(root + "/credit_names.txt")).toString();
const manifest = {
  revision: rev,
  license:
    "CC BY-NC 4.0 for listed contributions; underlying Pokémon rights reserved",
  species: {},
};
for (const id of ids) {
  const base = root + "/sprite/" + String(id).padStart(4, "0");
  const credits = (await read(base + "/credits.txt")).toString();
  const xml = (await read(base + "/AnimData.xml")).toString();
  const anims = {};
  for (const name of ["Idle", "Walk", "Attack"]) {
    const credit = credits
      .split(/\r?\n/)
      .map((l) => l.split("\t"))
      .filter((v) => v[2] === "CUR" && v[4]?.split(",").includes(name))
      .at(-1);
    if (!credit || credit[3] !== "CC_BY-NC_4" || credit[1] === "CHUNSOFT") {
      if (name === "Attack") continue;
      throw Error(
        "Animação sem contribuição CC identificada " + id + " " + name,
      );
    }
    const block = [...xml.matchAll(/<Anim>([\s\S]*?)<\/Anim>/g)]
      .map((m) => m[1])
      .find((b) => b.includes("<Name>" + name + "</Name>"));
    if (!block) throw Error("Animação ausente");
    const width = Number(block.match(/<FrameWidth>(\d+)/)?.[1]),
      height = Number(block.match(/<FrameHeight>(\d+)/)?.[1]);
    const durations = [...block.matchAll(/<Duration>(\d+)/g)].map((m) =>
      Number(m[1]),
    );
    if (!width || !height || !durations.length)
      throw Error("Metadados inválidos");
    const png = await read(base + "/" + name + "-Anim.png");
    const w = png.readUInt32BE(16),
      h = png.readUInt32BE(20);
    if (w % width || h !== height * 8)
      throw Error("Atlas inválido " + id + " " + name + " " + w + "x" + h);
    const image = PNG.sync.read(png);
    const shadow = await read(base + "/" + name + "-Shadow.png");
    const shadowImage = PNG.sync.read(shadow);
    if (shadowImage.width !== w || shadowImage.height !== h)
      throw Error("Sombra incompatível " + id + " " + name);
    const anchors = Array.from({ length: 8 }, (_, d) =>
      Array.from({ length: w / width }, (_, f) => {
        let minX = width,
          minY = height,
          maxX = -1,
          maxY = -1;
        for (let y = 0; y < height; y++)
          for (let x = 0; x < width; x++) {
            if (
              shadowImage.data[((d * height + y) * w + f * width + x) * 4 + 3]
            ) {
              minX = Math.min(minX, x);
              maxX = Math.max(maxX, x);
              minY = Math.min(minY, y);
              maxY = Math.max(maxY, y);
            }
          }
        if (maxX < 0)
          throw Error("Sombra vazia " + id + " " + name + " " + d + " " + f);
        return {
          x: (minX + maxX + 1) / 2,
          y: (minY + maxY + 1) / 2,
          width: maxX - minX + 1,
          height: maxY - minY + 1,
        };
      }),
    );
    const bottoms = Array(8).fill(0);
    for (let d = 0; d < 8; d++)
      for (let y = 0; y < height; y++)
        for (let x = 0; x < w; x++) {
          if (image.data[((d * height + y) * w + x) * 4 + 3] > 0)
            bottoms[d] = Math.max(bottoms[d], y + 1);
        }
    const visibleHeight =
      Math.max(...bottoms) -
      Math.min(
        ...Array.from({ length: 8 }, (_, d) => {
          for (let y = 0; y < height; y++)
            for (let x = 0; x < w; x++)
              if (image.data[((d * height + y) * w + x) * 4 + 3] > 0) return y;
          return height;
        }),
      );
    const file = id + "-" + name + ".png";
    await writeFile(dir + "/" + file, png);
    anims[name] = {
      file,
      width,
      height,
      frames: w / width,
      durations,
      bottoms,
      visibleHeight,
      anchors,
      shadowSha256: createHash("sha256").update(shadow).digest("hex"),
      credit: credit[1],
      sha256: createHash("sha256").update(png).digest("hex"),
    };
  }
  manifest.species[id] = { source: base, animations: anims };
}
await writeFile(
  "packages/game-content/data/sprites.json",
  JSON.stringify(manifest, null, 2),
);
await writeFile("docs/legal/sprite-credit-names.txt", names);
console.log("Sprites importados", ids);

const lookup = Object.fromEntries(
  names
    .split(/\r?\n/)
    .slice(1)
    .map((l) => {
      const [n, id] = l.split("\t");
      return [id, n];
    }),
);
const credits = Object.fromEntries(
  Object.entries(manifest.species).map(([id, s]) => [
    id,
    {
      source: s.source,
      authors: [
        ...new Set(
          Object.values(s.animations).map((a) => lookup[a.credit] || a.credit),
        ),
      ],
    },
  ]),
);
await writeFile(
  "packages/game-content/data/credits.json",
  JSON.stringify(credits, null, 2),
);
