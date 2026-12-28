import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const hash = (b) => createHash("sha256").update(b).digest("hex");
const worlds = JSON.parse(await readFile("tools/blender/worlds.json", "utf8"));
for (const world of worlds) {
  const name = world.biome + "-" + world.seed;
  const dir = "assets/generated/" + name;
  const source = await readFile(dir + "/manifest.json", "utf8");
  const manifest = JSON.parse(source);
  const glb = await readFile(dir + "/forest.glb");
  const publicName = world.public;
  if (source !== (await readFile(`apps/web/src/${world.manifest}.json`, "utf8")))
    throw Error("Manifesto do jogo diverge do gerado " + name);
  const f = manifest.terrain;
  // O campo cobre exatamente os limites do mundo; o da base é mais comprido por causa das salas internas.
  const [x0, x1, z0, z1] = manifest.bounds;
  if (!f || f.data.length !== f.cols * f.rows || f.x !== x0 || f.z !== z0 || f.cols !== x1 - x0 + 1 || f.rows !== z1 - z0 + 1 || f.cols < 61 || f.rows < 79)
    throw Error("Campo de altura inválido " + name);
  if (
    hash(await readFile("apps/web/public/world/" + publicName + ".glb")) !==
    hash(glb)
  )
    throw Error("GLB público desatualizado  " + name);
  if (
    glb.readUInt32LE(0) !== 0x46546c67 ||
    glb.readUInt32LE(4) !== 2 ||
    glb.readUInt32LE(8) !== glb.length ||
    hash(glb) !== manifest.sha256
  )
    throw Error("GLB inválido " + name);
  const json = JSON.parse(
    glb.subarray(20, 20 + glb.readUInt32LE(12)).toString(),
  );
  if (
    !json.meshes?.length ||
    !json.materials?.length ||
    !manifest.colliders?.length
  )
    throw Error("Geometria ausente " + name);
  console.log(
    name,
    glb.length + " bytes",
    json.meshes.length + " meshes",
    manifest.colliders.length + " colisores",
  );
}
const track = await readFile("assets/generated/grounding-track/track.glb");
if (
  track.readUInt32LE(0) !== 0x46546c67 ||
  track.readUInt32LE(4) !== 2 ||
  track.readUInt32LE(8) !== track.length ||
  hash(track) !==
    hash(await readFile("apps/web/public/world/grounding-track.glb"))
)
  throw Error("Pista de apoio inválida");
const sprites = JSON.parse(
  await readFile("packages/game-content/data/sprites.json", "utf8"),
);
for (const entry of Object.values(sprites.species))
  for (const a of Object.values(entry.animations)) {
    if (hash(await readFile("apps/web/public/sprites/" + a.file)) !== a.sha256)
      throw Error("Sprite inválido " + a.file);
  }
console.log("Hashes de sprites válidos");
