import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const hash = (b) => createHash("sha256").update(b).digest("hex");
for (const name of [
  "forest-12345",
  "forest-12346",
  "forest-12347",
  "coast-23456",
  "base-10001",
  "caldera-34567",
  "observatory-45678",
]) {
  const dir = "assets/generated/" + name;
  const manifest = JSON.parse(await readFile(dir + "/manifest.json", "utf8"));
  const glb = await readFile(dir + "/forest.glb");
  const publicName =
    name === "forest-12345"
      ? "forest"
      : name === "coast-23456"
        ? "coast"
        : name === "base-10001"
          ? "base-ambar"
          : name === "caldera-34567"
            ? "caldera"
            : name === "observatory-45678"
              ? "observatory"
              : name;
  if (
    hash(await readFile("apps/web/public/world/" + publicName + ".glb")) !==
    hash(glb)
  )
    throw Error("GLB público desatualizado " + name);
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
